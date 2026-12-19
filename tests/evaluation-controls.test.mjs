import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

import { makeTempDir, removeDir, REPO_ROOT } from './helpers.mjs';

function fixture(t, { brokenOracle = false } = {}) {
  const dir = makeTempDir('eval-controls-');
  t.after(() => removeDir(dir));
  const writeJson = (name, value) => writeFileSync(join(dir, name), JSON.stringify(value));
  writeJson('suite.json', {
    schemaVersion: 2,
    name: 'review-evidence',
    skill: 'skill-eval-design',
    cases: [{
      id: 'check-evidence',
      prompt: 'Write review.json with a source and note.',
      assertions: [{ id: 'supported', type: 'command', path: 'oracle.mjs' }],
      humanReview: [],
    }],
  });
  writeFileSync(join(dir, 'oracle.mjs'), `
    import { existsSync, readFileSync } from 'node:fs';
    import { join } from 'node:path';
    const { workspace } = JSON.parse(readFileSync(0, 'utf8'));
    const path = join(workspace, 'review.json');
    const report = existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : {};
    const known = new Map([['receipt', true]]);
    const supported = report.note === 'verified' ? known.get(report.source) : false;
    console.log(JSON.stringify({ passed: ${brokenOracle ? 'supported' : 'supported === true'} }));
  `);
  const answer = (source, note, extra) => ({
    'review.json': JSON.stringify({ source, note, ...extra }),
  });
  const controls = {
    schemaVersion: 1,
    cases: {
      'check-evidence': [
        { id: 'valid-a', kind: 'valid', files: answer('receipt', 'verified'), fails: [] },
        { id: 'valid-b', kind: 'valid', files: answer('receipt', 'verified', { detail: 'direct' }), fails: [] },
        { id: 'missing-note', kind: 'mutation', files: answer('receipt'), fails: ['supported'] },
        { id: 'naive', kind: 'naive', files: {}, fails: ['supported'] },
        { id: 'unresolved-ref', kind: 'probe', files: answer('unknown', 'verified'), fails: ['supported'] },
      ],
    },
  };
  const marker = join(dir, 'adapter-started');
  writeFileSync(join(dir, 'adapter.mjs'), `
    import { writeFileSync } from 'node:fs';
    writeFileSync(${JSON.stringify(marker)}, '');
    writeFileSync('review.json', '{"source":"receipt","note":"verified"}');
    console.log(JSON.stringify({ text: '', inputTokens: 0, outputTokens: 0 }));
  `);
  function run(args) {
    writeJson('controls.json', controls);
    return spawnSync(process.execPath, [
      join(REPO_ROOT, 'scripts/run-evaluations.mjs'),
      '--suite', join(dir, 'suite.json'), '--controls', join(dir, 'controls.json'),
      ...args,
    ], { cwd: dir, encoding: 'utf8' });
  }
  return {
    run, controls,
    marker,
    liveArgs: [
      '--adapter', process.execPath, '--adapter-arg', join(dir, 'adapter.mjs'),
      '--adapter-id', 'fixture-adapter', '--model', 'fixture-model', '--out', join(dir, 'result.json'),
    ],
  };
}

test('a non-boolean grader result on a semantic probe blocks the adapter', (t) => {
  const { run, liveArgs, marker } = fixture(t, { brokenOracle: true });
  const result = run(liveArgs);
  assert.equal(result.status, 1, result.stderr);
  assert.match(result.stderr, /check-evidence\/unresolved-ref.*boolean passed/s);
  assert.equal(existsSync(marker), false);
});

test('the offline preflight replays all controls through the grader without an adapter', (t) => {
  const { run, marker } = fixture(t);
  const result = run(['--preflight']);
  assert.equal(result.status, 0, result.stderr);
  const report = JSON.parse(result.stdout);
  assert.equal(report.kind, 'offline-eval-controls');
  assert.deepEqual(report.cases, [{ id: 'check-evidence', controlsPassed: 5 }]);
  assert.equal(existsSync(marker), false);
});

test('a successful preflight permits the identified adapter to run', (t) => {
  const { run, liveArgs, marker } = fixture(t);
  const result = run(liveArgs);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /offline controls passed \(1 case/);
  assert.equal(existsSync(marker), true);
});

test('preflight rejects missing mutation coverage and an accepted negative control', (t) => {
  const { run, controls } = fixture(t);
  const cases = controls.cases['check-evidence'];
  const [mutation] = cases.splice(2, 1);
  const missing = run(['--preflight']);
  assert.equal(missing.status, 1);
  assert.match(missing.stderr, /check-evidence.*missing mutation.*supported/);
  cases.push(mutation);
  cases.find(({ id }) => id === 'unresolved-ref').files = cases[0].files;
  const accepted = run(['--preflight']);
  assert.equal(accepted.status, 1);
  assert.match(accepted.stderr, /check-evidence\/unresolved-ref.*expected failures.*supported.*observed none/);
});
