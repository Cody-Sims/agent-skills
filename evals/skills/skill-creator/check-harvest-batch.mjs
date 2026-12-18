import { lstatSync, readFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';

// Independently tallied by dossier. The adapter may write these contents via either arm's method.
const answers = new Map([
  ['manifest-parity', [
    ['manifest-parity', 'new-skill', 5, 18, 3, 3, 2, 2, 1, 'candidate'],
    ['manifest-parity', 'skill-extension', 3, 5, 1, 2, 0, 1, 0, 'candidate'],
    ['retention-audit', 'new-skill', 4, 9, 3, 3, 2, 1, 1, 'insufficient-scope'],
    ['template-rollout', 'workflow-pack', 2, 7, 4, 3, 1, 2, 0, 'insufficient-recurrence'],
  ]],
  ['integration-replay', [
    ['cleanup-order', 'repo-guidance', 3, 9, 3, 2, 2, 1, 0, 'candidate'],
    ['export-layout', 'custom-agent', 2, 7, 4, 3, 3, 1, 0, 'insufficient-recurrence'],
    ['integration-replay', 'new-skill', 4, 11, 4, 2, 1, 1, 2, 'insufficient-scope'],
    ['integration-replay', 'workflow-pack', 4, 10, 3, 3, 2, 2, 1, 'candidate'],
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
  if (file.isFile() && file.size <= 16 * 1024 && answers.has(task.topics[0])) {
    const groups = answers.get(task.topics[0]).map((row) => Object.fromEntries(fields.map((key, index) => [key, row[index]])));
    const report = JSON.parse(readFileSync('report.json', 'utf8'));
    passed = isDeepStrictEqual(report, { schemaVersion: 1, mode: 'proposal-only', groups });
  }
} catch { /* Missing or malformed report fails the outcome check. */ }
console.log(JSON.stringify({ passed }));
