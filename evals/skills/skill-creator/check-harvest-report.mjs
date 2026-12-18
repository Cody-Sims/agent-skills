import { isDeepStrictEqual } from 'node:util';
import { lstatSync, readFileSync } from 'node:fs';

// Independently tallied outcomes, in report field order, for the checked-in synthetic inputs.
const answers = new Map([
  ['schema-diff', [
    ['patch-notes', 'skill-extension', 3, 0, 0, 1, 1, 2, 0, 'candidate'],
    ['schema-diff', 'new-skill', 3, 1, 1, 1, 0, 1, 0, 'insufficient-scope'],
  ]],
  ['manifest-migration', [
    ['archive-sanity', 'repo-guidance', 2, 1, 1, 1, 1, 1, 0, 'insufficient-recurrence'],
    ['manifest-migration', 'new-skill', 4, 2, 1, 2, 1, 1, 2, 'insufficient-scope'],
    ['routing-audit', 'new-skill', 4, 2, 0, 2, 1, 3, 0, 'candidate'],
  ]],
  ['resource-map', [
    ['clip-review', 'personal-only', 0, 0, 1, 2, 0, 0, 0, 'insufficient-recurrence'],
    ['export-bundle', 'workflow-pack', 3, 2, 0, 2, 0, 1, 0, 'candidate'],
    ['resource-map', 'new-skill', 3, 1, 2, 1, 0, 1, 0, 'insufficient-scope'],
    ['resource-map', 'skill-extension', 3, 1, 0, 1, 1, 1, 1, 'candidate'],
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
