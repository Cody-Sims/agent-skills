#!/usr/bin/env node

import { lstatSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

import { runLearningExperiment } from './lib/learning-experiment.mjs';
import { assertNoSymlinkComponents, sha256, sha256File, sha256Tree } from './lib/paths.mjs';
import { runJsonAdapterAsync } from './lib/process-adapter.mjs';
import { adapterLaunchDigests, normalizeSafeAdapterLaunch } from './lib/safe-adapter-launch.mjs';
import { analyzeSessionSignals } from './lib/session-opportunities.mjs';
import { discoverSkills } from './lib/skills.mjs';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const SKILLS = join(ROOT, 'skills');
const RUNS = join(ROOT, 'tmp', 'learning');
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const HELP = `Usage:
  learning fingerprint --skill NAME
  learning discover --signals FILE [--known FILE]
  learning experiment --plan FILE --run NAME --builder FILE --evaluator FILE --kind fixture|live --execute
  learning learn --signals FILE [--known FILE] --topic NAME [experiment options]

Build and evaluation scripts are trusted Node entrypoints. Use --env NAME
only for explicitly approved configuration, and --timeout-ms to set a call
deadline (default 45000). Experiments never install or promote a skill.
`;

function requireSlug(value) {
  if (!value || value.length > 64 || !SLUG.test(value)) throw new Error('Expected a lowercase slug of at most 64 characters.');
  return value;
}

function admittedFile(path, maxBytes) {
  if (!path) throw new Error('A required input file was not provided.');
  try {
    const file = assertNoSymlinkComponents(path);
    const stat = lstatSync(file);
    if (stat.isFile() && stat.size <= maxBytes) return file;
  } catch {
    // Existence and symlink errors can expose private input paths.
  }
  throw new Error('Input must be an accessible, bounded regular file with no symlink components.');
}

function readJson(path) {
  return JSON.parse(readFileSync(admittedFile(path, 1024 * 1024), 'utf8'));
}

function launch(entrypoint, label, timeoutMs, environmentNames) {
  const file = admittedFile(entrypoint, 256 * 1024);
  for (const dir of [SKILLS, RUNS]) {
    const from = relative(dir, file);
    if (from === '' || !from.startsWith(`..${sep}`)) throw new Error('Adapters cannot be loaded from a skill or a learning run.');
  }
  const digest = sha256File(file);
  const launch = normalizeSafeAdapterLaunch({ command: process.execPath, entrypoint: file, args: [file], environmentNames });
  const { launchSha256 } = adapterLaunchDigests(launch);
  return {
    digest, launchSha256,
    async request(request, cwd) {
      if (sha256File(admittedFile(file, 256 * 1024)) !== digest) throw new Error('Adapter changed after admission.');
      return runJsonAdapterAsync({ ...launch, cwd, request, timeoutMs, label });
    },
  };
}

function discover({ signals, known }) {
  return analyzeSessionSignals({
    observations: readJson(signals),
    catalog: discoverSkills(SKILLS).map(({ name }) => name),
    knownOpportunities: known ? readJson(known) : [],
  });
}

async function main() {
  const [action, ...args] = process.argv.slice(2);
  if (!action || action === '--help') return process.stdout.write(HELP);
  if (!['fingerprint', 'discover', 'experiment', 'learn'].includes(action)) throw new Error('Unknown learning action.');
  const discovery = {
    signals: { type: 'string' },
    known: { type: 'string' },
  };
  const experiment = {
    plan: { type: 'string' }, run: { type: 'string' },
    builder: { type: 'string' }, evaluator: { type: 'string' }, kind: { type: 'string' },
    execute: { type: 'boolean' }, env: { type: 'string', multiple: true, default: [] },
    'timeout-ms': { type: 'string', default: '45000' },
  };
  const options = action === 'fingerprint' ? { skill: { type: 'string' } }
    : action === 'discover' ? discovery
      : action === 'experiment' ? experiment : { ...experiment, ...discovery, topic: { type: 'string' } };
  const { values } = parseArgs({ args, options });
  if (action === 'fingerprint') {
    const path = assertNoSymlinkComponents(join(SKILLS, requireSlug(values.skill)));
    if (!lstatSync(join(path, 'SKILL.md')).isFile()) throw new Error('The active skill is missing a regular SKILL.md.');
    console.log(sha256Tree(path));
    return;
  }
  if (action === 'discover') {
    console.log(JSON.stringify(discover(values), null, 2));
    return;
  }
  if (!values.execute || !['fixture', 'live'].includes(values.kind)) {
    throw new Error('Experiment execution requires --execute and an explicit fixture or live adapter kind.');
  }
  const spec = readJson(values.plan);
  let opportunitySha256;
  if (action === 'learn') {
    const topic = requireSlug(values.topic);
    const artifact = spec.mode === 'new' ? 'new-skill' : 'repair-skill';
    const matches = discover(values).candidates.filter((entry) => entry.topic === topic && entry.artifact === artifact
      && (artifact === 'new-skill' ? topic === spec.skill : entry.skill === spec.skill));
    if (matches.length !== 1) throw new Error('The selected plan does not match exactly one actionable learning opportunity.');
    opportunitySha256 = sha256(JSON.stringify(matches[0]));
  }
  const run = requireSlug(values.run);
  const timeoutMs = Number(values['timeout-ms']);
  if (!Number.isSafeInteger(timeoutMs) || timeoutMs < 1_000 || timeoutMs > 120_000) {
    throw new Error('The adapter timeout must be between 1000 and 120000 ms.');
  }
  const builder = launch(values.builder, 'Learning builder', timeoutMs, values.env);
  const evaluator = launch(values.evaluator, 'Learning evaluator', timeoutMs, values.env);
  if (values.kind === 'live' && builder.digest === evaluator.digest) {
    throw new Error('Live experiments require separately reviewed builder and evaluator entrypoints.');
  }
  mkdirSync(assertNoSymlinkComponents(RUNS), { recursive: true, mode: 0o700 });
  const runDir = join(RUNS, run);
  const receipt = await runLearningExperiment({
    skillsRoot: SKILLS, runDir, spec, opportunitySha256,
    adapter: {
      kind: values.kind,
      id: `${evaluator.digest}:${evaluator.launchSha256}`,
      builderSha256: builder.digest,
      builderLaunchSha256: builder.launchSha256,
    },
    async build(input, workspace) {
      const { response } = await builder.request({ protocolVersion: 1, stage: 'build', model: spec.model, ...input }, workspace);
      if (values.kind === 'live' && response?.model !== spec.model) throw new Error('Builder model does not match the plan.');
      return response?.skillContent;
    },
    async evaluate(input, workspace) {
      const { response, durationMs } = await evaluator.request({ protocolVersion: 1, stage: 'evaluate', model: spec.model, ...input }, workspace);
      if (values.kind === 'live' && response?.model !== spec.model) throw new Error('Evaluator model does not match the plan.');
      return { text: response?.text, inputTokens: response?.inputTokens, outputTokens: response?.outputTokens, durationMs };
    },
  });
  console.log(JSON.stringify({
    status: receipt.status, reason: receipt.reason, calls: receipt.calls,
    receipt: relative(ROOT, join(runDir, 'experiment.receipt.json')),
  }));
  if (receipt.status === 'blocked') process.exitCode = 2;
  else if (['rejected', 'inconclusive'].includes(receipt.status)) process.exitCode = 3;
}

main().catch((error) => {
  console.error(error instanceof SyntaxError ? 'Learning input is not valid JSON.' : error.message);
  process.exitCode = 1;
});
