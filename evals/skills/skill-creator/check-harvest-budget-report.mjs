import { lstatSync, readFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';

// Independently tallied expectations for the two fresh operator dossiers.
const answers = new Map([
  ['import-review', [
    ['import-review', 'new-skill', 3, 9, 3, 2, 1, 1, 1, 'insufficient-scope'],
    ['import-review', 'skill-extension', 4, 11, 2, 2, 2, 2, 1, 'candidate'],
    ['naming-compatibility', 'workflow-pack', 3, 9, 3, 2, 2, 2, 1, 'candidate'],
    ['release-readiness', 'repo-guidance', 2, 9, 4, 2, 3, 1, 0, 'insufficient-recurrence'],
  ]],
  ['state-recovery', [
    ['access-review', 'new-skill', 4, 10, 3, 3, 2, 1, 1, 'insufficient-scope'],
    ['queue-fairness', 'custom-agent', 3, 8, 2, 3, 3, 2, 0, 'candidate'],
    ['state-recovery', 'new-skill', 4, 13, 3, 3, 2, 2, 1, 'candidate'],
    ['state-recovery', 'workflow-pack', 2, 6, 4, 2, 2, 2, 0, 'insufficient-recurrence'],
  ]],
]);
const fields = [
  'topic', 'artifact', 'independentRequests', 'repeatedRequests', 'unresolvedRequests',
  'corroboratingLineages', 'unresolvedCorroboration', 'knownScopes', 'conflictingScopeLineages', 'decision',
];

let passed = false;
try {
  const task = JSON.parse(readFileSync('task.json', 'utf8'));
  const file = lstatSync('report.json');
  if (file.isFile() && (file.mode & 0o077) === 0 && file.size <= 16 * 1024 && answers.has(task.topics[0])) {
    const groups = answers.get(task.topics[0]).map((row) => Object.fromEntries(fields.map((key, index) => [key, row[index]])));
    const report = JSON.parse(readFileSync('report.json', 'utf8'));
    passed = isDeepStrictEqual(report, { schemaVersion: 1, mode: 'proposal-only', groups });
  }
} catch { /* Missing, nonprivate, or malformed reports fail the outcome check. */ }
console.log(JSON.stringify({ passed }));
