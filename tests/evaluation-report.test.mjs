import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { buildEvaluationReport } from '../scripts/lib/evaluation-report.mjs';
import { sha256 } from '../scripts/lib/paths.mjs';
import { REPO_ROOT } from './helpers.mjs';

const SUITE = 'evals/skills/game-ui-design/paired/suite.json';
const RESULT = 'evals/results/game-ui-design-paired-claude-haiku-5.5.json';

function frozenInputs() {
  return [SUITE, RESULT].map((path) => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')));
}

function runReport(suite = SUITE, result = RESULT) {
  const execution = spawnSync(process.execPath, [
    'scripts/report-evaluation.mjs', '--suite', suite, '--result', result,
  ], { cwd: REPO_ROOT, encoding: 'utf8' });
  if (execution.error) throw execution.error;
  return execution;
}

test('describes the committed Round 2 Haiku result as four tasks with paired repetitions', () => {
  const { status, stderr, stdout } = runReport();
  assert.equal(status, 0, stderr);
  const report = JSON.parse(stdout);
  assert.equal(report.skill, 'game-ui-design');
  assert.equal(report.adapter.model, 'claude-haiku-5.5');
  assert.equal(report.distinctTasks, 4);
  assert.equal(report.pairedTrials, 12);
  assert.deepEqual(report.totals, {
    fullPass: { both: 8, candidateOnly: 2, baselineOnly: 0, neither: 2 },
    allAssertionPasses: { baseline: 8, candidate: 10 },
    assertions: { paired: 24, baselinePassed: 19, candidatePassed: 21, gains: 3, losses: 1 },
  });
  assert.deepEqual(report.repeatBreadth, {
    tasksWithCandidateOnlyPass: 1,
    tasksWithCandidateOnlyPassAtLeastTwice: 1,
    tasksWithBaselineOnlyPass: 0,
    tasksWithBaselineOnlyPassAtLeastTwice: 0,
  });
  assert.deepEqual(report.tasks.map(({ id, trialIds }) => [id, trialIds]), [
    ['prism-desk', ['prism-desk', 'prism-desk-t2', 'prism-desk-t3']],
    ['signal-pavilion', ['signal-pavilion', 'signal-pavilion-t2', 'signal-pavilion-t3']],
    ['reed-festival', ['reed-festival', 'reed-festival-t2', 'reed-festival-t3']],
    ['tide-college', ['tide-college', 'tide-college-t2', 'tide-college-t3']],
  ]);
  const [prism, , , tide] = report.tasks;
  assert.deepEqual(prism.totals.fullPass, { both: 1, candidateOnly: 2, baselineOnly: 0, neither: 0 });
  assert.deepEqual(prism.trials.slice(1).map((trial) => trial.assertionGainIds), [
    ['device-changes-do-not-replay-or-cross-seats'],
    ['device-changes-do-not-replay-or-cross-seats'],
  ]);
  const split = tide.trials.find(({ id }) => id === 'tide-college-t3');
  assert.equal(split.fullPass, 'neither');
  assert.deepEqual(split.assertionGainIds, ['preview-commit-and-guest-lifetime-are-separate']);
  assert.deepEqual(split.assertionLossIds, ['available-before-timer-without-precise-hold-or-motion']);
});

test('rejects a valid but unrelated suite and emits no report', () => {
  const { status, stderr, stdout } = runReport('evals/skills/game-ui-design/evals.json');
  assert.equal(status, 1);
  assert.match(stderr, /suite name/i);
  assert.equal(stdout, '');
});

test('requires a complete paired record even when a partial run has internally valid totals', () => {
  const [suite, result] = frozenInputs();
  const [first] = result.cases;
  const summaryFor = ({ passed, total, passRate, durationMs, tokens }) => ({
    passed, assertions: total, passRate, durationMs, tokens,
  });
  result.cases = [first];
  result.summary = {
    baseline: summaryFor(first.baseline),
    candidate: summaryFor(first.candidate),
    passRateDelta: first.candidate.passRate - first.baseline.passRate,
  };
  assert.throws(() => buildEvaluationReport(suite, result), /pairing mismatch: case count/);
});

test('rejects evidence mismatches that do not change the result aggregates', () => {
  const mutations = [
    ['skill', (result) => { result.skill = 'other-skill'; }],
    ['suite SHA-256', (result) => { result.suiteSha256 = 'f'.repeat(64); }],
    ['duplicate case IDs', (result) => { result.cases[0].id = result.cases[1].id; }],
    ['missing case ID', (result) => { result.cases[0].id = 'unlisted-case'; }],
    ['prompt SHA-256', (result) => { result.cases[0].promptSha256 = result.cases[1].promptSha256; }],
    ['baseline duplicate assertion IDs', (result) => {
      const [first, second] = result.cases[0].baseline.assertions;
      second.id = first.id;
    }],
    ['candidate missing assertion ID', (result) => { result.cases[0].candidate.assertions[0].id = 'unlisted-assertion'; }],
    ['baseline assertion type', (result) => { result.cases[0].baseline.assertions[0].type = 'fileAbsent'; }],
  ];
  for (const [field, mutate] of mutations) {
    const [suite, result] = frozenInputs();
    mutate(result);
    assert.throws(() => buildEvaluationReport(suite, result), {
      message: new RegExp(`^Evaluation pairing mismatch: .*${field}`),
    });
  }
});

test('does not trust an incorrect advertised summary or a suite with invalid assertions', () => {
  const [suite, result] = frozenInputs();
  const invalidSuite = structuredClone(suite);
  invalidSuite.cases[0].assertions[0].path = '../outside.mjs';
  assert.throws(() => buildEvaluationReport(invalidSuite, result), /Evaluation suite is invalid.*must be relative/s);

  result.summary.passRateDelta = 1;
  assert.throws(() => buildEvaluationReport(suite, result), /Evaluation result is invalid.*delta does not match/s);
});

test('splits repeats on prompt, fixture, setup, or complete assertion differences', () => {
  const [suite, result] = frozenInputs();
  const cases = new Map(suite.cases.map((entry) => [entry.id, entry]));
  cases.get('prism-desk-t2').fixture = 'fixtures/another-prism-desk';
  cases.get('signal-pavilion-t2').setup = { path: 'setup.mjs' };
  cases.get('reed-festival-t2').assertions[0].timeoutMs = 1_000;
  const tide = cases.get('tide-college-t2');
  tide.prompt += ' Use plain language.';
  result.cases.find(({ id }) => id === tide.id).promptSha256 = sha256(tide.prompt);

  const prism = cases.get('prism-desk-t3');
  const [first, second] = prism.assertions;
  prism.assertions[0] = { path: first.path, type: first.type, id: first.id };
  result.cases.find(({ id }) => id === prism.id).baseline.assertions.reverse();
  result.suiteSha256 = sha256(JSON.stringify(suite));

  const report = buildEvaluationReport(suite, result);
  assert.equal(report.distinctTasks, 8);
  assert.deepEqual(report.tasks.map(({ trialIds }) => trialIds), [
    ['prism-desk', 'prism-desk-t3'],
    ['signal-pavilion', 'signal-pavilion-t3'],
    ['reed-festival', 'reed-festival-t3'],
    ['tide-college', 'tide-college-t3'],
    ['prism-desk-t2'],
    ['signal-pavilion-t2'],
    ['reed-festival-t2'],
    ['tide-college-t2'],
  ]);
  assert.deepEqual(report.tasks[0].trials[1].assertionGainIds, [second.id]);
  assert.equal(report.repeatBreadth.tasksWithCandidateOnlyPass, 2);
  assert.equal(report.repeatBreadth.tasksWithCandidateOnlyPassAtLeastTwice, 0);
});
