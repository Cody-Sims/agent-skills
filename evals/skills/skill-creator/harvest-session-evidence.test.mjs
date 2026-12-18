import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../../../skills/skill-creator/scripts/harvest-session-evidence.mjs', import.meta.url));
const digest = (id) => id === null ? null : id.toString(16).padStart(64, '0');
const row = (session, lineage, scope, source = 'request', artifact = 'new-skill') => ({
  session: digest(session), lineage: digest(lineage), scope: digest(scope),
  source, topic: 'field-audit', artifact,
});
const snapshot = (...observations) => ({ schemaVersion: 1, topics: ['field-audit'], observations });
const execute = (input, args = []) => spawnSync(process.execPath, [cli, ...args], {
  input: typeof input === 'string' || Buffer.isBuffer(input) ? input : JSON.stringify(input),
  encoding: 'utf8',
});

test('collapses forks and repeated asks without promoting corroboration or unresolved rows', () => {
  const rows = [
    row(1, 21, 41), row(2, 21, 41), row(1, 21, 41),
    row(3, 22, 42), row(4, 23, 43), row(5, 23, 44),
    row(6, 24, 45, 'corroboration'), row(7, 24, 46, 'corroboration'),
    row(8, 22, 46, 'corroboration'), row(9, null, 47),
    row(10, null, null, 'corroboration'),
  ];
  const result = execute(snapshot(...rows));
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr, '');
  assert.deepEqual(JSON.parse(result.stdout), {
    schemaVersion: 1,
    mode: 'proposal-only',
    groups: [{
      topic: 'field-audit', artifact: 'new-skill',
      independentRequests: 3, repeatedRequests: 3, unresolvedRequests: 1,
      corroboratingLineages: 2, unresolvedCorroboration: 1,
      knownScopes: 2, conflictingScopeLineages: 1, decision: 'candidate',
    }],
  });
  assert.equal(execute(snapshot(...rows.reverse())).stdout, result.stdout);
});

test('requires two known scopes for a new skill, not for an extension', () => {
  const observations = [row(1, 21, 41), row(2, 22, 41), row(3, 23, null)];
  const result = execute(snapshot(...observations, ...observations.map((entry) => ({
    ...entry, artifact: 'skill-extension',
  }))));
  assert.equal(result.status, 0, result.stderr);
  const { groups } = JSON.parse(result.stdout);
  assert.deepEqual(groups.map(({ artifact, decision }) => [artifact, decision]), [
    ['new-skill', 'insufficient-scope'], ['skill-extension', 'candidate'],
  ]);
});

test('orders a topic before topics that share its slug prefix', () => {
  const result = execute({
    schemaVersion: 1, topics: ['field-audit', 'field'],
    observations: [row(1, 21, 41), { ...row(1, 21, 41), topic: 'field' }],
  });
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout).groups.map((group) => group.topic), ['field', 'field-audit']);
});

test('rejects private or ambiguous shapes and over-budget stdin without echoing input', () => {
  const cases = [
    snapshot({ ...row(1, 21, 41), prompt: 'private-marker' }),
    snapshot({ ...row(1, 21, 41), topic: 'not-allowlisted' }),
    snapshot(row(1, 21, 41), row(1, 22, 41)),
    snapshot({ ...row(1, 21, 41), session: 'private-marker' }),
    snapshot(...Array.from({ length: 513 }, () => row(1, 21, 41))),
    Buffer.concat([Buffer.alloc(257 * 1024, 32), Buffer.from('{"private":"private-marker"}')]),
    Buffer.from([255]),
  ];
  for (const input of cases) {
    const result = execute(input);
    assert.equal(result.status, 1);
    assert.equal(result.stdout, '');
    assert.equal(result.stderr, 'Invalid or out-of-budget session evidence snapshot.\n');
  }
  const withArgument = execute(snapshot(), ['private-marker']);
  assert.equal(withArgument.status, 1);
  assert.equal(withArgument.stdout, '');
  assert.doesNotMatch(withArgument.stderr, /private-marker/);
});
