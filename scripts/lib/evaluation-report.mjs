import { readFileSync } from 'node:fs';

import { validateEvaluationResult, validateEvaluationSuite } from './evaluations.mjs';
import { sha256 } from './paths.mjs';

const SUITE_SCHEMA = JSON.parse(readFileSync(new URL('../../schemas/eval-suite.schema.json', import.meta.url), 'utf8'));
const RESULT_SCHEMA = JSON.parse(readFileSync(new URL('../../schemas/eval-result.schema.json', import.meta.url), 'utf8'));

function requireValid(label, errors) {
  if (errors.length > 0) throw new Error(`Evaluation ${label} is invalid:\n${errors.join('\n')}`);
}

function requireMatch(matches, field) {
  if (!matches) throw new Error(`Evaluation pairing mismatch: ${field}.`);
}

function taskKey({ prompt, fixture, setup, assertions }) {
  return JSON.stringify([prompt, fixture ?? null, setup ?? null, assertions], (_, value) => {
    // Ignore object key order, but preserve assertion order as used by the runner.
    return value && typeof value === 'object' && !Array.isArray(value)
      ? Object.fromEntries(Object.keys(value).sort().map((key) => [key, value[key]]))
      : value;
  });
}

function passingAssertions(expected, trial, arm) {
  const grades = new Map(trial[arm].assertions.map((grade) => [grade.id, grade]));
  const label = `${expected.id}/${arm}`;
  requireMatch(trial[arm].assertions.length === expected.assertions.length, `${label} assertion count`);
  requireMatch(grades.size === expected.assertions.length, `${label} duplicate assertion IDs`);
  const passed = new Set();
  for (const { id, type } of expected.assertions) {
    const grade = grades.get(id);
    requireMatch(grade, `${label} missing assertion ID ${id}`);
    requireMatch(grade.type === type, `${label} assertion type for ${id}`);
    if (grade.passed) passed.add(id);
  }
  return passed;
}

function describeTrial(expected, actual) {
  const { id, assertions, humanReview } = expected;
  requireMatch(actual.promptSha256 === sha256(expected.prompt), `${id} prompt SHA-256`);
  requireMatch(actual.humanReview.length === humanReview.length && humanReview.every((review, index) => {
    const recorded = actual.humanReview[index];
    return recorded.id === review.id && recorded.question === review.question;
  }), `${id} human-review questions`);

  const baseline = passingAssertions(expected, actual, 'baseline');
  const candidate = passingAssertions(expected, actual, 'candidate');
  const baselineFullPass = baseline.size === assertions.length;
  const candidateFullPass = candidate.size === assertions.length;
  let fullPass = 'neither';
  if (baselineFullPass && candidateFullPass) fullPass = 'both';
  else if (candidateFullPass) fullPass = 'candidateOnly';
  else if (baselineFullPass) fullPass = 'baselineOnly';

  return {
    id,
    fullPass,
    assertionCount: assertions.length,
    baselinePassedAssertionIds: [...baseline],
    candidatePassedAssertionIds: [...candidate],
    assertionGainIds: [...candidate].filter((assertionId) => !baseline.has(assertionId)),
    assertionLossIds: [...baseline].filter((assertionId) => !candidate.has(assertionId)),
    humanReview: actual.humanReview,
  };
}

function summarizeTrials(trials) {
  const fullPass = { both: 0, candidateOnly: 0, baselineOnly: 0, neither: 0 };
  const assertions = { paired: 0, baselinePassed: 0, candidatePassed: 0, gains: 0, losses: 0 };
  for (const trial of trials) {
    fullPass[trial.fullPass]++;
    assertions.paired += trial.assertionCount;
    assertions.baselinePassed += trial.baselinePassedAssertionIds.length;
    assertions.candidatePassed += trial.candidatePassedAssertionIds.length;
    assertions.gains += trial.assertionGainIds.length;
    assertions.losses += trial.assertionLossIds.length;
  }
  return {
    fullPass,
    allAssertionPasses: {
      baseline: fullPass.both + fullPass.baselineOnly,
      candidate: fullPass.both + fullPass.candidateOnly,
    },
    assertions,
  };
}

export function buildEvaluationReport(suite, result) {
  requireValid('suite', validateEvaluationSuite(SUITE_SCHEMA, suite));
  requireValid('result', validateEvaluationResult(RESULT_SCHEMA, result));
  requireMatch(result.suite === suite.name, 'suite name');
  requireMatch(result.skill === suite.skill, 'skill');
  requireMatch(result.suiteSha256 === sha256(JSON.stringify(suite)), 'suite SHA-256');
  requireMatch(result.cases.length === suite.cases.length, 'case count');
  const resultCases = new Map(result.cases.map((entry) => [entry.id, entry]));
  requireMatch(resultCases.size === suite.cases.length, 'duplicate case IDs');

  const groups = new Map();
  for (const expected of suite.cases) {
    const actual = resultCases.get(expected.id);
    requireMatch(actual, `missing case ID ${expected.id}`);
    const key = taskKey(expected);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(describeTrial(expected, actual));
  }
  const tasks = [...groups.values()].map((trials) => ({
    id: trials[0].id,
    trialIds: trials.map(({ id }) => id),
    totals: summarizeTrials(trials),
    trials,
  }));
  const countTasks = (outcome, minimum) => tasks.filter((task) => task.totals.fullPass[outcome] >= minimum).length;
  return {
    suite: result.suite,
    skill: result.skill,
    suiteSha256: result.suiteSha256,
    skillSha256: result.skillSha256,
    ...(result.baselineSkillSha256 ? { baselineSkillSha256: result.baselineSkillSha256 } : {}),
    generatedAt: result.generatedAt,
    ...(result.adapter ? { adapter: result.adapter } : {}),
    distinctTasks: tasks.length,
    pairedTrials: result.cases.length,
    totals: summarizeTrials(tasks.flatMap(({ trials }) => trials)),
    repeatBreadth: {
      tasksWithCandidateOnlyPass: countTasks('candidateOnly', 1),
      tasksWithCandidateOnlyPassAtLeastTwice: countTasks('candidateOnly', 2),
      tasksWithBaselineOnlyPass: countTasks('baselineOnly', 1),
      tasksWithBaselineOnlyPassAtLeastTwice: countTasks('baselineOnly', 2),
    },
    tasks,
  };
}
