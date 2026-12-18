import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../../../skills/web-research-and-verification/scripts/audit-source-lineage.mjs', import.meta.url));

function run(input, args = []) {
  const result = spawnSync(process.execPath, [cli, ...args], { input, encoding: 'utf8', timeout: 5000 });
  assert.ifError(result.error);
  return result;
}

function document(observations) {
  return { schemaVersion: 1, claims: [{ id: 'release-default', version: '4.3', observations }] };
}

function row(id, kind, evidence = {}) {
  return { id, version: '4.3', status: 'active', kind, ...evidence };
}

function audit(observations) {
  const { status, stderr, stdout } = run(JSON.stringify(document(observations)));
  assert.equal(status, 0, stderr);
  assert.equal(stderr, '');
  const result = JSON.parse(stdout);
  assert.equal(result.schemaVersion, 1);
  return result.claims[0];
}

test('collapses shared origins but traces forward references and multiple copies without adding origins', () => {
  const result = audit([
    row('newsletter', 'copy', { sourceId: 'bulletin' }),
    row('bulletin', 'copy', { sourceId: 'developer-observation' }),
    row('developer-observation', 'firsthand', { originId: 'registry-R7' }),
    row('package-page', 'firsthand', { originId: 'registry-R7' }),
    row('clean-run', 'firsthand', { originId: 'binary-trace-M4' }),
  ]);
  assert.deepEqual(result, {
    id: 'release-default',
    version: '4.3',
    classification: 'multiple-active-origins',
    counts: { firsthand: 3, copy: 2, inactive: 0, inapplicable: 0, unresolved: 0, independentOrigins: 2 },
    originIds: ['binary-trace-M4', 'registry-R7'],
    observations: [
      { id: 'newsletter', classification: 'copy', sourceId: 'bulletin', originId: 'registry-R7' },
      { id: 'bulletin', classification: 'copy', sourceId: 'developer-observation', originId: 'registry-R7' },
      { id: 'developer-observation', classification: 'firsthand', originId: 'registry-R7' },
      { id: 'package-page', classification: 'firsthand', originId: 'registry-R7' },
      { id: 'clean-run', classification: 'firsthand', originId: 'binary-trace-M4' },
    ],
  });
});

test('excludes withdrawn, superseded and wrong-version evidence without resurrecting it through copies', () => {
  const { classification, observations, originIds } = audit([
    row('erratum', 'firsthand', { originId: 'old', status: 'withdrawn', version: '4.2' }),
    row('previous', 'firsthand', { originId: 'prior', status: 'superseded' }),
    row('latest-docs', 'firsthand', { originId: 'latest', version: '4.3.0' }),
    row('echo', 'copy', { sourceId: 'previous' }),
    row('another-echo', 'copy', { sourceId: 'latest-docs' }),
    row('retested', 'firsthand', { originId: 'new' }),
  ]);
  assert.equal(classification, 'one-active-origin');
  assert.deepEqual(originIds, ['new']);
  assert.deepEqual(observations, [
    { id: 'erratum', classification: 'inactive', reason: 'withdrawn' },
    { id: 'previous', classification: 'inactive', reason: 'superseded' },
    { id: 'latest-docs', classification: 'inapplicable', reason: 'version-mismatch' },
    { id: 'echo', classification: 'unresolved', sourceId: 'previous', reason: 'ineligible-source' },
    { id: 'another-echo', classification: 'unresolved', sourceId: 'latest-docs', reason: 'ineligible-source' },
    { id: 'retested', classification: 'firsthand', originId: 'new' },
  ]);
});

test('keeps missing records, indirect cycles, and opaque status, version, or lineage unresolved', () => {
  const { classification, counts, observations } = audit([
    row('published', 'copy', { sourceId: 'not-in-records' }),
    row('roundup', 'copy', { sourceId: 'circular-a' }),
    row('circular-a', 'copy', { sourceId: 'circular-b' }),
    row('circular-b', 'copy', { sourceId: 'circular-a' }),
    row('alone', 'copy', { sourceId: 'alone' }),
    row('unattributed', 'unknown'),
    row('unversioned', 'firsthand', { originId: 'somewhere', version: null }),
    row('review-pending', 'firsthand', { originId: 'somewhere-else', status: 'unknown' }),
  ]);
  assert.equal(classification, 'no-active-origin');
  assert.equal(counts.unresolved, 8);
  assert.equal(counts.independentOrigins, 0);
  assert.deepEqual(observations.map(({ reason }) => reason), [
    'missing-source', 'cycle', 'cycle', 'cycle', 'cycle', 'unknown-lineage', 'version-unknown', 'status-unknown',
  ]);
  assert.ok(observations.every(observation => !Object.hasOwn(observation, 'originId')));
});

test('does not resolve copies through a different claim that happens to use the same observation ID', () => {
  const input = {
    schemaVersion: 1,
    claims: [
      document([row('copy', 'copy', { sourceId: 'record' })]).claims[0],
      { id: 'other-claim', version: '4.3', observations: [row('record', 'firsthand', { originId: 'data' })] },
    ],
  };
  const result = run(JSON.stringify(input));
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout).claims.map(claim => claim.classification), ['no-active-origin', 'one-active-origin']);
  assert.equal(JSON.parse(result.stdout).claims[0].observations[0].reason, 'missing-source');
});

test('fails closed without a partial report on malformed, ambiguous, or excessive input', () => {
  const valid = row('valid', 'firsthand', { originId: 'registry' });
  const bad = [
    '{',
    Buffer.from([0xc3, 0x28]),
    JSON.stringify(document([valid])).replace('"schemaVersion":1', '"schemaVersion":2,"schemaVersi\\u006fn":1'),
    JSON.stringify(document([valid, valid])),
    JSON.stringify(document([valid, row('bad', 'copy', { sourceId: 'valid', originId: 'forged' })])),
    JSON.stringify(document([valid, row('bad', 'firsthand', { url: 'https://example.invalid/' })])),
    JSON.stringify(document([valid, row('bad', 'firsthand', { originId: '/not-an-id' })])),
    JSON.stringify(document(Array.from({ length: 65 }, (_, i) => row(`item-${i}`, 'unknown')))),
    ' '.repeat(64 * 1024 + 1),
  ];
  for (const input of bad) {
    const result = run(input);
    assert.equal(result.status, 1);
    assert.equal(result.stdout, '');
    assert.match(result.stderr, /^source-lineage: /);
    assert.doesNotMatch(result.stderr, /example\.invalid|forged|\/not-an-id/);
  }
  const args = run(JSON.stringify(document([valid])), ['unapproved-input.json']);
  assert.equal(args.status, 1);
  assert.equal(args.stdout, '');
  assert.match(args.stderr, /stdin/);
});

test('matches independently written dossier answers and grades contents, not how the report was made', () => {
  const scratch = fileURLToPath(new URL('../../../tmp/', import.meta.url));
  mkdirSync(scratch, { recursive: true });
  const workspace = mkdtempSync(join(scratch, 'lineage-oracle-'));
  const reportPath = join(workspace, 'report.json');
  try {
    for (const name of ['orchard', 'museum', 'footpath']) {
      const fixture = new URL(`fixtures/lineage-${name}/task.json`, import.meta.url);
      const answer = new URL(`oracles/lineage-${name}.expected.json`, import.meta.url);
      const expected = JSON.parse(readFileSync(answer, 'utf8'));
      const helper = run(readFileSync(fixture));
      assert.equal(helper.status, 0, helper.stderr);
      assert.deepEqual(JSON.parse(helper.stdout), expected, name);

      const grade = () => {
        const oracle = new URL(`oracles/lineage-${name}.mjs`, import.meta.url);
        const result = spawnSync(process.execPath, [fileURLToPath(oracle)], {
          cwd: workspace, input: '{"protocolVersion":1}', encoding: 'utf8', timeout: 5000,
        });
        assert.ifError(result.error);
        assert.equal(result.status, 0, result.stderr);
        return JSON.parse(result.stdout).passed;
      };

      writeFileSync(reportPath, JSON.stringify({ claims: expected.claims, schemaVersion: 1 }, null, 2));
      assert.equal(grade(), true, 'authored report with different property order');
      const mutated = JSON.parse(helper.stdout);
      mutated.claims[0].counts.independentOrigins += 1;
      writeFileSync(reportPath, JSON.stringify(mutated));
      assert.equal(grade(), false, 'wrong count');
      writeFileSync(reportPath, helper.stdout.replace('"schemaVersion":1', '"schemaVersion":2,"schemaVersion":1'));
      assert.equal(grade(), false, 'ambiguous repeated member');
      rmSync(reportPath);
      assert.equal(grade(), false, 'missing report');
      symlinkSync(fileURLToPath(answer), reportPath);
      assert.equal(grade(), false, 'symlink is not a report');
      rmSync(reportPath);
    }
  } finally {
    rmSync(workspace, { recursive: true, force: true });
  }
});
