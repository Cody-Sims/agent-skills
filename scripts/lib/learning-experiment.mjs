import { copyFileSync, lstatSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';

import { validate } from '../validate-skills.mjs';
import { runEvaluationSuite, validateEvaluationSuite } from './evaluations.mjs';
import { parseFrontmatter } from './frontmatter.mjs';
import { assertNoSymlinkComponents, pathEntryExists, sha256, sha256Tree, walkFiles } from './paths.mjs';
import { findSecrets } from './skills.mjs';

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SHA = /^[a-f0-9]{64}$/;
const MAX_SKILL_BYTES = 64 * 1024;
const SUITE_SCHEMA = JSON.parse(readFileSync(new URL('../../schemas/eval-suite.schema.json', import.meta.url), 'utf8'));

export function assessPairedTrials(trials, { adapterKind, minRuns, minWins, requireWins = true }) {
  const blocked = (reason) => ({ status: 'blocked', reason });
  if (!['live', 'fixture'].includes(adapterKind) || !Number.isInteger(minRuns)
      || minRuns < 2 || !Number.isInteger(minWins) || minWins < 1
      || !Array.isArray(trials) || trials.length !== minRuns) {
    return blocked('incomplete-trials');
  }
  const matched = new Map();
  let regression = false;
  for (const [index, trial] of trials.entries()) {
    if (!Array.isArray(trial?.cases) || trial.cases.length === 0) return blocked('incomplete-cases');
    const seen = new Set();
    for (const entry of trial.cases) {
      if (!entry || typeof entry.id !== 'string' || seen.has(entry.id)
          || !Array.isArray(entry.humanReview) || entry.humanReview.some(({ status }) => status !== 'pass')) {
        return blocked('unresolved-case');
      }
      seen.add(entry.id);
      const before = entry.baseline?.assertions;
      const after = entry.candidate?.assertions;
      if (!Array.isArray(before) || before.length < 1 || !Array.isArray(after) || before.length !== after.length
          || new Set(before.map((signal) => signal?.id)).size !== before.length
          || before.some((signal, i) => typeof signal?.id !== 'string' || typeof signal.passed !== 'boolean'
            || signal.id !== after[i]?.id || typeof after[i].passed !== 'boolean')) {
        return blocked('unmatched-assertions');
      }
      const identity = JSON.stringify([entry.promptSha256, before.map(({ id, type }) => [id, type])]);
      if (index === 0) matched.set(entry.id, { identity, wins: 0 });
      const match = matched.get(entry.id);
      if (match?.identity !== identity) return blocked('unmatched-cases');
      if (before.some(({ passed }, i) => passed && !after[i].passed)) regression = true;
      if (after.every(({ passed }) => passed) && before.some(({ passed }) => !passed)) match.wins += 1;
    }
    if (seen.size !== matched.size) return blocked('unmatched-cases');
  }
  const wins = [...matched.values()].filter((entry) => entry.wins === minRuns).length;
  const metrics = { wins, cases: matched.size, runs: minRuns };
  if (regression) return { status: 'rejected', reason: 'regression', ...metrics };
  if (requireWins && wins < minWins) return { status: 'inconclusive', reason: 'insufficient-reproduced-wins', ...metrics };
  if (adapterKind === 'fixture') return { status: 'experimental-pass', reason: 'fixture-only', ...metrics };
  return { status: 'eligible-for-review', reason: 'paired-gates-passed', ...metrics };
}

function exactFields(value, fields) {
  return value && typeof value === 'object' && !Array.isArray(value)
    && Object.keys(value).length === fields.length && fields.every((key) => Object.hasOwn(value, key));
}

function within(value, min, max) {
  return Number.isInteger(value) && value >= min && value <= max;
}

function boundedText(value, max) {
  return typeof value === 'string' && value.trim().length > 0 && Buffer.byteLength(value) <= max;
}

function slug(value) {
  return boundedText(value, 64) && SLUG.test(value);
}

function behaviorSuite(name, skill, cases) {
  if (!Array.isArray(cases) || !within(cases.length, 1, 16)) throw new Error('Each behavior split requires 1–16 cases.');
  const suite = {
    schemaVersion: 1, name, skill,
    cases: cases.map((entry) => {
      if (!exactFields(entry, ['id', 'family', 'prompt', 'assertions']) || !slug(entry.id)
          || !slug(entry.family) || !boundedText(entry.prompt, 8_192) || !Array.isArray(entry.assertions)) {
        throw new Error('Invalid learning behavior case.');
      }
      return { id: entry.id, prompt: entry.prompt, assertions: entry.assertions, humanReview: [] };
    }),
  };
  if (validateEvaluationSuite(SUITE_SCHEMA, suite).length) throw new Error('Invalid objective learning assertions.');
  return suite;
}

function validateSpec(spec, adapter) {
  if (!exactFields(spec, ['schemaVersion', 'skill', 'mode', 'baselineSha256', 'objective', 'model',
    'runs', 'rounds', 'minWins', 'maxCalls', 'development', 'holdout', 'routing'])
      || spec.schemaVersion !== 1 || !slug(spec.skill) || /claude|anthropic/i.test(spec.skill)
      || !['repair', 'new'].includes(spec.mode)
      || (spec.mode === 'repair' ? typeof spec.baselineSha256 !== 'string' || !SHA.test(spec.baselineSha256) : spec.baselineSha256 !== null)
      || !boundedText(spec.objective, 1_000) || !boundedText(spec.model, 128)
      || !within(spec.runs, 2, 5) || !within(spec.rounds, 1, 3) || !within(spec.minWins, 1, 16)
      || !within(spec.maxCalls, 1, 240) || !['fixture', 'live'].includes(adapter?.kind) || !boundedText(adapter.id, 200)) {
    throw new Error('Invalid learning experiment plan or adapter identity.');
  }
  const development = behaviorSuite('development', spec.skill, spec.development);
  const holdout = behaviorSuite('holdout', spec.skill, spec.holdout);
  const families = new Set(spec.development.map(({ family }) => family));
  const prompts = new Set(spec.development.map(({ prompt }) => prompt.trim().replace(/\s+/g, ' ').toLowerCase()));
  if (spec.holdout.some(({ family, prompt }) => families.has(family)
      || prompts.has(prompt.trim().replace(/\s+/g, ' ').toLowerCase()))) {
    throw new Error('Development and holdout cases overlap.');
  }
  if (Math.min(development.cases.length, holdout.cases.length) < spec.minWins
      || !Array.isArray(spec.routing) || !within(spec.routing.length, 2, 16)
      || spec.routing.some((entry) => !exactFields(entry, ['id', 'prompt', 'activate']) || !slug(entry.id)
        || !boundedText(entry.prompt, 8_192) || typeof entry.activate !== 'boolean')
      || new Set(spec.routing.map(({ id }) => id)).size !== spec.routing.length
      || !spec.routing.some(({ activate }) => activate) || !spec.routing.some(({ activate }) => !activate)) {
    throw new Error('The plan requires enough behavior cases and both positive and negative routing cases.');
  }
  const routing = {
    schemaVersion: 1, name: 'routing', skill: spec.skill,
    cases: spec.routing.map(({ id, prompt, activate }) => ({
      id, prompt, humanReview: [],
      assertions: [{ id: 'selection', type: 'regex', value: activate ? '^yes$' : '^no$' }],
    })),
  };
  const worstCaseCalls = spec.rounds * (1 + spec.runs * 2 * development.cases.length)
    + spec.runs * 2 * (holdout.cases.length + routing.cases.length);
  if (worstCaseCalls > spec.maxCalls) throw new Error('Experiment cannot complete within the call budget.');
  return { development, holdout, routing };
}

function skillSnapshot(root) {
  assertNoSymlinkComponents(root);
  const files = walkFiles(root);
  const skillFile = join(root, 'SKILL.md');
  if (!files.includes('SKILL.md') || files.length > 200
      || files.reduce((bytes, file) => bytes + lstatSync(join(root, file)).size, 0) > 4 * 1024 * 1024
      || lstatSync(skillFile).size > MAX_SKILL_BYTES) {
    throw new Error('Skill snapshot is missing SKILL.md or exceeds its admission limits.');
  }
  return { root, content: readFileSync(skillFile, 'utf8'), sha256: sha256Tree(root) };
}

function copySkill(source, destination) {
  mkdirSync(destination);
  for (const file of walkFiles(source)) {
    const target = join(destination, file);
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(join(source, file), target);
  }
}

function saveReceipt(runDir, receipt) {
  const target = join(runDir, 'experiment.receipt.json');
  const temp = join(runDir, '.next-receipt.json');
  writeFileSync(temp, `${JSON.stringify(receipt, null, 2)}\n`, { flag: 'wx', mode: 0o600 });
  renameSync(temp, target);
}

function recordTrials(trials) {
  return trials.map(({ suiteSha256, cases, summary }) => ({ suiteSha256, cases, summary }));
}

export async function runLearningExperiment({ skillsRoot, runDir, spec: input, adapter, opportunitySha256, build, evaluate }) {
  const spec = structuredClone(input);
  const suites = validateSpec(spec, adapter);
  const source = assertNoSymlinkComponents(join(skillsRoot, spec.skill));
  runDir = assertNoSymlinkComponents(runDir);
  const pathFromSkills = relative(assertNoSymlinkComponents(skillsRoot), runDir);
  if (!pathFromSkills.startsWith(`..${sep}`)) throw new Error('Run output must be outside the catalog skills directory.');
  if (pathEntryExists(runDir)) throw new Error('The selected learning run already exists; use a new run directory.');
  const original = pathEntryExists(source) ? skillSnapshot(source) : null;
  if ((original?.sha256 ?? null) !== spec.baselineSha256) throw new Error('The active baseline does not match the plan.');
  const adapterIdentity = { id: adapter.id, model: spec.model };
  const receipt = {
    schemaVersion: 1, skill: spec.skill, mode: spec.mode, planSha256: sha256(JSON.stringify(spec)),
    adapter: {
      ...adapterIdentity, kind: adapter.kind,
      builderSha256: adapter.builderSha256 ?? null,
      builderLaunchSha256: adapter.builderLaunchSha256 ?? null,
    },
    opportunitySha256: opportunitySha256 ?? null,
    baselineSha256: spec.baselineSha256, candidateSha256: null, candidatePath: null,
    status: 'running', phase: 'snapshot', startedAt: new Date().toISOString(), calls: 0, rounds: [],
  };
  mkdirSync(runDir, { mode: 0o700 });
  saveReceipt(runDir, receipt);
  const call = (operation, request, workspace) => {
    if (receipt.calls >= spec.maxCalls) throw new Error('Learning adapter call budget exhausted.');
    receipt.calls += 1;
    return operation(request, workspace);
  };
  const fail = (status, reason) => Object.assign(receipt, { status, reason });
  let baseline = null;
  let candidate = null;
  const stillSealed = () => {
    if ((pathEntryExists(source) ? skillSnapshot(source).sha256 : null) !== spec.baselineSha256
        || (baseline && skillSnapshot(baseline.root).sha256 !== baseline.sha256)
        || (candidate && skillSnapshot(candidate.root).sha256 !== candidate.sha256)) {
      throw new Error('A sealed skill snapshot or the active baseline changed.');
    }
  };

  const execute = async (suite, mode) => {
    const trials = [];
    for (let i = 0; i < spec.runs; i += 1) {
      stillSealed();
      const result = await runEvaluationSuite({
        suite, skillRoot: candidate.root, skillContent: candidate.content, skillSha256: candidate.sha256,
        ...(baseline ? { baselineSkill: baseline } : {}),
        tempRoot: join(runDir, 'work'), adapter: adapterIdentity,
        execute: ({ case: entry, skillContent, workspace }) => {
          const target = mode === 'routing'
            ? { description: skillContent ? parseFrontmatter(skillContent).data.description : null }
            : { skillContent };
          return call(evaluate, { mode, prompt: entry.prompt, ...target }, workspace);
        },
      });
      if (baseline && result.baselineSkillSha256 !== baseline.sha256) throw new Error('Paired baseline evidence is missing.');
      stillSealed();
      trials.push(result);
    }
    return trials;
  };

  const assess = (trials, requireWins = true) => assessPairedTrials(trials, {
    adapterKind: adapter.kind, minRuns: spec.runs, minWins: spec.minWins, requireWins,
  });
  const passed = ({ status }) => status === 'eligible-for-review' || status === 'experimental-pass';
  const allCandidateCasesPass = (trials) => trials.every(({ cases }) => cases.every((entry) => entry.candidate.passRate === 1));

  try {
    if (original) {
      const copy = join(runDir, 'baseline', spec.skill);
      mkdirSync(dirname(copy));
      copySkill(source, copy);
      baseline = skillSnapshot(copy);
      if (baseline.sha256 !== original.sha256) throw new Error('Baseline changed during snapshot.');
    }
    const baselineTier = baseline ? parseFrontmatter(baseline.content).data.metadata?.tier : 'experimental';
    const builderWorkspace = join(runDir, 'builder');
    mkdirSync(builderWorkspace, { mode: 0o700 });
    for (let round = 1; round <= spec.rounds; round += 1) {
      receipt.phase = 'build';
      const skillContent = await call(build, {
        skill: spec.skill, mode: spec.mode, objective: spec.objective,
        previousSkill: baseline?.content ?? null, priorCandidate: candidate?.content ?? null,
        development: suites.development.cases.map(({ id, prompt }) => ({ id, prompt })),
        feedback: receipt.rounds.map(({ decision, trials }) => ({
          decision,
          failedCases: [...new Set(trials.flatMap(({ cases }) => cases
            .filter((entry) => entry.candidate.passRate < 1).map(({ id }) => id)))],
        })),
      }, builderWorkspace);
      stillSealed();
      receipt.candidatePath = null;
      receipt.candidateSha256 = null;
      if (!boundedText(skillContent, MAX_SKILL_BYTES) || skillContent === baseline?.content
          || findSecrets(skillContent).length > 0) {
        fail('rejected', 'invalid-or-unchanged-candidate');
        break;
      }
      let data;
      try {
        data = parseFrontmatter(skillContent).data;
      } catch {
        fail('rejected', 'candidate-format-or-tier');
        break;
      }
      if (data.metadata?.tier !== baselineTier || data.license !== 'MIT' || Object.hasOwn(data, 'allowed-tools')) {
        fail('rejected', 'candidate-format-or-tier');
        break;
      }
      const parent = join(runDir, `candidate-${round}`);
      const root = join(parent, spec.skill);
      mkdirSync(parent);
      if (baseline) copySkill(baseline.root, root);
      else mkdirSync(root);
      writeFileSync(join(root, 'SKILL.md'), skillContent);
      if (validate({ skillsRoot: parent, profile: 'portable' }).hasErrors()) {
        fail('rejected', 'candidate-format-or-tier');
        break;
      }
      candidate = skillSnapshot(root);
      receipt.candidatePath = relative(runDir, root);
      receipt.candidateSha256 = candidate.sha256;
      receipt.phase = 'development';
      const trials = await execute(suites.development, 'behavior');
      const decision = assess(trials);
      receipt.rounds.push({ round, candidateSha256: candidate.sha256, decision, trials: recordTrials(trials) });
      fail(decision.status, decision.reason);
      if (!passed(decision)) continue;

      receipt.phase = 'confirmation';
      const confirmation = await execute(suites.holdout, 'behavior');
      const confirmationDecision = assess(confirmation);
      if (passed(confirmationDecision) && !allCandidateCasesPass(confirmation)) {
        Object.assign(confirmationDecision, { status: 'inconclusive', reason: 'confirmation-assertion-failed' });
      }
      receipt.confirmation = { decision: confirmationDecision, trials: recordTrials(confirmation) };
      fail(confirmationDecision.status, confirmationDecision.reason);
      if (!passed(confirmationDecision)) break;
      receipt.phase = 'routing';
      const routing = await execute(suites.routing, 'routing');
      const routingDecision = assess(routing, false);
      receipt.routing = { decision: routingDecision, trials: recordTrials(routing) };
      if (!allCandidateCasesPass(routing) || !passed(routingDecision)) fail('rejected', 'routing-gate-failed');
      break;
    }
  } catch (error) {
    fail('blocked', error.cleanupUncertain ? 'cleanup-uncertain' : 'experiment-incomplete');
  }
  receipt.finishedAt = new Date().toISOString();
  saveReceipt(runDir, receipt);
  return receipt;
}
