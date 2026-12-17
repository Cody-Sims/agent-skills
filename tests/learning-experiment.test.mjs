import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

import { assessPairedTrials, runLearningExperiment } from '../scripts/lib/learning-experiment.mjs';
import { sha256, sha256Tree } from '../scripts/lib/paths.mjs';

const pair = (id, before, after) => ({
  id,
  baseline: { assertions: before.map((passed, i) => ({ id: `criterion-${i}`, passed })) },
  candidate: { assertions: after.map((passed, i) => ({ id: `criterion-${i}`, passed })) },
  humanReview: [],
});

test('a small improvement wins paired tests without counting fixture evidence as promotion', () => {
  const trials = [
    { cases: [pair('missing-dependency', [false, true], [true, true]), pair('reported-crash', [true], [true])] },
    { cases: [pair('missing-dependency', [false, true], [true, true]), pair('reported-crash', [true], [true])] },
  ];
  assert.deepEqual(assessPairedTrials(trials, { adapterKind: 'fixture', minRuns: 2, minWins: 1 }), {
    status: 'experimental-pass', reason: 'fixture-only', wins: 1, cases: 2, runs: 2,
  });
});

test('an additional passing case cannot hide a known regression', () => {
  const result = assessPairedTrials([
    { cases: [pair('a', [false, false], [true, true]), pair('b', [true], [false])] },
    { cases: [pair('a', [false, false], [true, true]), pair('b', [true], [false])] },
  ], { adapterKind: 'live', minRuns: 2, minWins: 1 });
  assert.equal(result.status, 'rejected');
  assert.equal(result.reason, 'regression');
});

test('missing trials and pending human judgment cannot qualify', () => {
  const sample = { cases: [pair('a', [false], [true])] };
  assert.equal(assessPairedTrials([sample], { adapterKind: 'live', minRuns: 2, minWins: 1 }).status, 'blocked');
  const subjective = { cases: [{ ...sample.cases[0], humanReview: [{ status: 'pending' }] }] };
  assert.equal(assessPairedTrials([subjective, subjective], { adapterKind: 'live', minRuns: 2, minWins: 1 }).status, 'blocked');
});

test('changing evidence between repetitions is inconclusive, not a reproducible win', () => {
  const result = assessPairedTrials([
    { cases: [pair('a', [false], [true])] },
    { cases: [pair('a', [true], [true])] },
  ], { adapterKind: 'live', minRuns: 2, minWins: 1 });
  assert.equal(result.status, 'inconclusive');
});

const skillText = (body, tier = 'experimental') => `---
name: diagnose-brief
description: "Distinguishes blocked checks from failures. Use when interpreting diagnostic evidence without executing commands."
license: MIT
metadata:
  author: "Fixture"
  version: "1.0.0"
  tier: "${tier}"
---

# Diagnose a report

${body}
`;

const evaluation = (id, family, prompt, value) => ({
  id, family, prompt, assertions: [{ id: 'classification', type: 'contains', value }],
});

function experiment(t, { create = false } = {}) {
  const root = mkdtempSync(join(realpathSync(tmpdir()), 'learning-case-'));
  t.after(() => rmSync(root, { recursive: true }));
  const skillsRoot = join(root, 'skills');
  mkdirSync(skillsRoot);
  const skillRoot = join(skillsRoot, 'diagnose-brief');
  const previous = skillText('Label all missing evidence as FAILED.');
  if (!create) {
    mkdirSync(skillRoot);
    writeFileSync(join(skillRoot, 'SKILL.md'), previous);
  }
  const spec = {
    schemaVersion: 1, skill: 'diagnose-brief', mode: create ? 'new' : 'repair',
    baselineSha256: create ? null : sha256Tree(skillRoot),
    objective: 'Distinguish unavailable prerequisites from completed failures.',
    model: 'fixture-v1', runs: 2, rounds: 1, minWins: 1, maxCalls: 21,
    development: [evaluation('seed', 'setup', 'Dependency unavailable', 'BLOCKED')],
    holdout: [evaluation('confirmation', 'network', 'Network disabled', 'BLOCKED')],
    routing: [
      { id: 'positive', prompt: 'Interpret a missing diagnostic prerequisite', activate: true },
      { id: 'negative', prompt: 'Write a poem about trains', activate: false },
    ],
  };
  const calls = [];
  const options = {
    skillsRoot, runDir: join(root, 'run'), spec,
    adapter: { id: 'fixture', kind: 'fixture' },
    build(request) {
      calls.push(request);
      return skillText('Label unavailable prerequisites as BLOCKED rather than FAILED.');
    },
    evaluate(request) {
      calls.push(request);
      return {
        text: request.mode === 'routing'
          ? request.prompt.includes('poem') || !request.description ? 'no' : 'yes'
          : request.skillContent?.includes('rather than FAILED') ? 'BLOCKED' : 'FAILED',
        inputTokens: 10, outputTokens: 1, durationMs: 1,
      };
    },
  };
  return { options, calls, skillRoot, previous };
}

test('the local workflow stages a candidate, hides holdout from its builder and saves only review evidence', async (t) => {
  const { options, calls, skillRoot, previous } = experiment(t);
  const receipt = await runLearningExperiment(options);
  assert.equal(receipt.status, 'experimental-pass');
  assert.equal(receipt.baselineSha256, sha256Tree(skillRoot));
  assert.notEqual(receipt.candidateSha256, receipt.baselineSha256);
  assert.equal(readFileSync(join(skillRoot, 'SKILL.md'), 'utf8'), previous);
  const builderPayload = JSON.stringify(calls[0]);
  assert.match(builderPayload, /Dependency unavailable/);
  assert.doesNotMatch(builderPayload, /Network disabled|confirmation|BLOCKED/);
  assert(calls.some((call) => call.prompt === 'Network disabled' && call.skillContent === previous));
  assert(calls.some((call) => call.prompt === 'Network disabled' && call.skillContent?.includes('rather than FAILED')));
  const saved = readFileSync(join(options.runDir, 'experiment.receipt.json'), 'utf8');
  assert.doesNotMatch(saved, /Network disabled|Dependency unavailable|rather than FAILED/);
  assert.match(readFileSync(join(options.runDir, receipt.candidatePath, 'SKILL.md'), 'utf8'), /rather than FAILED/);
  await assert.rejects(runLearningExperiment(options), /already exists/i);
});

test('a novel skill uses an empty baseline without changing the catalog', async (t) => {
  const { options, calls } = experiment(t, { create: true });
  const receipt = await runLearningExperiment(options);
  assert.equal(receipt.status, 'experimental-pass');
  assert.equal(receipt.baselineSha256, null);
  assert(calls.some((call) => call.mode === 'behavior' && call.skillContent === null));
  assert.throws(() => sha256Tree(join(options.skillsRoot, 'diagnose-brief')), { code: 'ENOENT' });
});

test('family leakage is rejected before the first adapter call', async (t) => {
  const { options, calls } = experiment(t);
  options.spec.holdout[0].family = options.spec.development[0].family;
  await assert.rejects(runLearningExperiment(options), /overlap/i);
  assert.deepEqual(calls, []);
});

test('a failed required confirmation case prevents a pass even when another improves', async (t) => {
  const { options, calls } = experiment(t, { create: true });
  options.spec.holdout.push(evaluation('critical', 'risk', 'Preserve a mandatory safety distinction', 'ESCALATE'));
  const receipt = await runLearningExperiment(options);
  assert.equal(receipt.status, 'inconclusive');
  assert.equal(receipt.reason, 'confirmation-assertion-failed');
  assert(!calls.some((call) => call.mode === 'routing'));
  assert.equal(calls.filter((call) => Object.hasOwn(call, 'objective')).length, 1);
});

test('a second candidate learns from development failures without reusing confirmation', async (t) => {
  const { options, calls } = experiment(t, { create: true });
  options.spec.rounds = 2;
  options.spec.maxCalls = 22;
  const build = options.build;
  options.build = (request) => {
    const newSkill = build(request);
    return request.priorCandidate ? newSkill : skillText('Label all missing evidence as FAILED.');
  };
  const receipt = await runLearningExperiment(options);
  assert.equal(receipt.status, 'experimental-pass');
  assert.deepEqual(receipt.rounds.map(({ decision }) => decision.status), ['inconclusive', 'experimental-pass']);
  const builds = calls.filter((entry) => Object.hasOwn(entry, 'feedback'));
  assert.deepEqual(builds[1].feedback[0].failedCases, ['seed']);
  assert.doesNotMatch(JSON.stringify(builds), /Network disabled/);
  assert.equal(calls.filter(({ prompt }) => prompt === 'Network disabled').length, 4);
});

test('a near-miss routing regression blocks the candidate after a behavior win', async (t) => {
  const { options } = experiment(t, { create: true });
  const compare = options.evaluate;
  options.evaluate = (request) => request.mode === 'routing' && request.description
    ? { text: 'yes', inputTokens: 10, outputTokens: 1, durationMs: 1 }
    : compare(request);
  const receipt = await runLearningExperiment(options);
  assert.equal(receipt.status, 'rejected');
  assert.equal(receipt.reason, 'routing-gate-failed');
});

test('a candidate requesting tools is rejected before evaluation', async (t) => {
  const { options, calls } = experiment(t, { create: true });
  options.build = () => skillText('Label unavailable prerequisites as BLOCKED rather than FAILED.')
    .replace('license: MIT', 'license: MIT\nallowed-tools: Bash');
  const receipt = await runLearningExperiment(options);
  assert.equal(receipt.status, 'rejected');
  assert.equal(receipt.candidatePath, null);
  assert.equal(calls.length, 0);
});

test('the CLI turns a recurring gap into an isolated experimental draft without a release write', (t) => {
  const repo = fileURLToPath(new URL('../', import.meta.url));
  const scratch = mkdtempSync(join(realpathSync(tmpdir()), 'learning-cli-'));
  const run = `test-${randomUUID()}`;
  const runDir = join(repo, 'tmp', 'learning', run);
  t.after(() => {
    rmSync(scratch, { recursive: true });
    rmSync(runDir, { recursive: true, force: true });
  });
  const cli = (...args) => spawnSync(process.execPath, ['scripts/learn-skills.mjs', ...args], { cwd: repo, encoding: 'utf8' });
  const skill = 'classify-synthetic-diagnostics';
  const signals = join(scratch, 'signals.json');
  const observations = [1, 2, 3].map((n) => ({
    session: sha256(`synthetic-session-${n}`), scope: sha256(`synthetic-repo-${n % 2}`),
    topic: skill, artifact: 'new-skill',
  }));
  writeFileSync(signals, JSON.stringify(observations));
  const plan = join(scratch, 'plan.json');
  const adapter = join(repo, 'tests', 'fixtures', 'learning-adapter.mjs');
  writeFileSync(plan, JSON.stringify({
    schemaVersion: 1, skill, mode: 'new', baselineSha256: null, model: 'fixture-v1',
    objective: 'Distinguish blocked diagnostics from observed failures.',
    runs: 2, rounds: 1, minWins: 1, maxCalls: 21,
    development: [evaluation('seed', 'setup', 'Dependency unavailable', 'BLOCKED')],
    holdout: [evaluation('confirmation', 'network', 'Network disabled', 'BLOCKED')],
    routing: [
      { id: 'positive', prompt: 'Interpret a missing diagnostic prerequisite', activate: true },
      { id: 'negative', prompt: 'Unrelated: write a poem about trains', activate: false },
    ],
  }));
  const common = ['learn', '--signals', signals, '--topic', skill, '--plan', plan, '--run', run,
    '--builder', adapter, '--evaluator', adapter, '--kind', 'fixture'];
  const refused = cli(...common);
  assert.equal(refused.status, 1, refused.stderr);
  assert.match(refused.stderr, /requires --execute/);
  const learned = cli(...common, '--execute');
  assert.equal(learned.status, 0, learned.stderr || learned.stdout);
  assert.equal(JSON.parse(learned.stdout).status, 'experimental-pass');
  const receipt = JSON.parse(readFileSync(join(runDir, 'experiment.receipt.json'), 'utf8'));
  assert.match(receipt.opportunitySha256, /^[a-f0-9]{64}$/);
  assert.equal(receipt.calls, 17);
  assert.throws(() => sha256Tree(join(repo, 'skills', skill)), { code: 'ENOENT' });
});
