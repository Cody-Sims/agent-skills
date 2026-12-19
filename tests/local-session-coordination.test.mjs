import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, symlinkSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { promisify } from 'node:util';

import { makeTempDir, removeDir, REPO_ROOT } from './helpers.mjs';

const exec = promisify(execFile);
const script = join(REPO_ROOT, 'skills/local-session-coordination/scripts/coordination.mjs');
const [major, minor] = process.versions.node.split('.').map(Number);
const supported = major > 22 || (major === 22 && minor >= 13);
let DatabaseSync;
if (supported) {
  try {
    ({ DatabaseSync } = await import('node:sqlite'));
  } catch (error) {
    if (error.code !== 'ERR_UNKNOWN_BUILTIN_MODULE') throw error;
  }
}
const options = { skip: !DatabaseSync && 'requires Node 22.13 or newer with node:sqlite' };
const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('GIT_')));

async function fixture(t) {
  const dir = makeTempDir('coordination-');
  const primary = join(dir, 'primary');
  const a = join(dir, 'a');
  const b = join(dir, 'b');
  const db = join(primary, '.git', 'agent-session-coordination-v1.sqlite');
  t.after(() => removeDir(dir));
  const git = (...args) => exec('git', ['-C', dir, '-c', 'core.hooksPath=/dev/null', ...args], { env });
  await git('init', '--template=', primary);
  await git('-C', primary, '-c', 'user.name=Ledger Test', '-c', 'user.email=ledger@example.invalid',
    '-c', 'commit.gpgSign=false', 'commit', '--allow-empty', '-m', 'Fixture');
  await git('-C', primary, 'worktree', 'add', '--detach', a);
  await git('-C', primary, 'worktree', 'add', '--detach', b);
  return { primary, a, b, db, git };
}

async function cli(cwd, args, stdin, overrides = {}) {
  const child = exec(process.execPath, [script, ...args], { cwd, env: { ...env, ...overrides }, timeout: 30_000 });
  child.child.stdin.on('error', () => {});
  child.child.stdin.end(stdin);
  let stdout;
  let code = 0;
  try {
    ({ stdout } = await child);
  } catch (error) {
    if (!Number.isInteger(error.code) || !error.stdout) throw error;
    ({ stdout, code } = error);
  }
  return { code, value: JSON.parse(stdout) };
}

async function ok(cwd, ...args) {
  const result = await cli(cwd, args);
  assert.equal(result.code, 0, JSON.stringify(result.value));
  return result.value;
}

async function enqueue(cwd, task) {
  const result = await cli(cwd, ['enqueue'], JSON.stringify(task));
  assert.equal(result.code, 0, JSON.stringify(result.value));
  return result.value;
}

async function refused(cwd, args, stdin) {
  const result = await cli(cwd, args, stdin);
  assert.notEqual(result.code, 0);
  assert.equal(typeof result.value.error, 'string');
  return result.value;
}

test('status from a linked worktree is read-only when the ledger is absent', options, async (t) => {
  const { a, db } = await fixture(t);
  assert.deepEqual(await cli(a, ['status'], undefined, {
    GIT_DIR: join(a, 'unrelated'),
    GIT_COMMON_DIR: join(a, 'unrelated-common'),
    GIT_WORK_TREE: join(a, 'unrelated-worktree'),
  }), { code: 0, value: { tasks: [], ready: [] } });
  assert.equal(existsSync(db), false);
  assert.equal(existsSync(`${db}-journal`), false);
});

test('one overlapping claim wins a linked-worktree race and a disjoint task backfills', options, async (t) => {
  const { primary, a, b, db } = await fixture(t);
  await enqueue(a, { id: 'tree', paths: ['Src/Feature/'] });
  await enqueue(b, { id: 'file', paths: ['src/feature/item.js'] });
  await enqueue(b, { id: 'independent', paths: ['src/features/item.js'] });
  assert.deepEqual((await ok(primary, 'status')).ready.sort(), ['file', 'independent', 'tree']);

  const worktrees = [a, b];
  const contenders = [['claim', 'tree', 'owner-a'], ['claim', 'file', 'owner-b']];
  const results = await Promise.all(contenders.map((args, index) => cli(worktrees[index], args)));
  assert.equal(results.filter(({ code }) => code === 0).length, 1, JSON.stringify(results));
  const winner = results.findIndex(({ code }) => code === 0);
  const claim = results[winner].value;
  assert.equal(claim.id, contenders[winner][1]);
  assert.equal(claim.owner, contenders[winner][2]);
  assert.equal(claim.generation, 1);
  assert.equal(typeof claim.token, 'string');

  const before = readFileSync(db);
  const status = await ok(primary, 'status');
  assert.deepEqual(readFileSync(db), before);
  assert.deepEqual(status.ready, ['independent']);
  assert.equal(status.tasks.find(({ id }) => id === claim.id).stale, false);
  assert.ok(status.tasks.every((task) => !Object.hasOwn(task, 'token')));
  assert.equal(JSON.stringify(status).includes(claim.token), false);
  await refused(worktrees[winner], ['claim', 'independent', 'another-owner']);
  assert.equal((await ok(worktrees[1 - winner], 'claim', 'independent', 'owner-backfill')).status, 'active');
  assert.equal(existsSync(`${db}-wal`), false);
});

test('dependencies require completion and named resources conflict exactly', options, async (t) => {
  const { primary, a, b } = await fixture(t);
  await refused(a, ['enqueue'], JSON.stringify({ id: 'early', resources: ['lane'], requires: ['missing'] }));
  await enqueue(a, { id: 'base', resources: ['build:unity'] });
  await enqueue(a, { id: 'dependent', paths: ['docs'], requires: ['base'] });
  await enqueue(b, { id: 'resource-peer', resources: ['build:unity'] });
  await enqueue(b, { id: 'other-resource', resources: ['build:unity:other'] });

  await refused(b, ['claim', 'dependent', 'owner-b']);
  const base = await ok(a, 'claim', 'base', 'owner-a');
  await refused(b, ['claim', 'resource-peer', 'owner-b']);
  const other = await ok(b, 'claim', 'other-resource', 'owner-b');
  assert.deepEqual((await ok(primary, 'status')).ready, []);
  await ok(b, 'release', other.id, other.token);
  assert.equal((await ok(a, 'release', base.id, base.token)).status, 'queued');
  await refused(b, ['claim', 'dependent', 'owner-b']);

  const retry = await ok(a, 'claim', 'base', 'owner-a');
  assert.equal((await ok(a, 'complete', retry.id, retry.token)).status, 'done');
  assert.ok((await ok(b, 'status')).ready.includes('dependent'));
  assert.equal((await ok(b, 'claim', 'dependent', 'owner-b')).status, 'active');
});

test('stale grants keep blocking; explicit recovery fences previous generations', options, async (t) => {
  const { primary, a, b, db } = await fixture(t);
  await enqueue(a, { id: 'task', paths: ['src/'] });
  await enqueue(b, { id: 'overlapping', paths: ['src/file.js'] });
  const first = await ok(a, 'claim', 'task', 'owner-a');
  await refused(b, ['heartbeat', first.id, first.token]);
  await refused(b, ['recover', first.id, String(first.generation)]);
  assert.equal((await ok(a, 'heartbeat', first.id, first.token)).generation, first.generation);

  const ageClaim = () => {
    const connection = new DatabaseSync(db);
    try {
      connection.prepare('UPDATE tasks SET heartbeat_at = ? WHERE id = ?')
        .run(Date.now() - 31 * 60_000, first.id);
    } finally {
      connection.close();
    }
  };
  ageClaim();
  const status = await ok(primary, 'status');
  assert.equal(status.tasks.find(({ id }) => id === first.id).stale, true);
  assert.deepEqual(status.ready, []);
  await refused(b, ['claim', 'overlapping', 'owner-b']);
  await refused(b, ['heartbeat', first.id, first.token]);
  assert.equal((await ok(a, 'heartbeat', first.id, first.token)).stale, false);
  await refused(b, ['recover', first.id, String(first.generation)]);
  ageClaim();
  await refused(b, ['recover', first.id, String(first.generation + 1)]);
  const recovered = await ok(b, 'recover', first.id, String(first.generation));
  assert.equal(recovered.status, 'queued');
  assert.match(recovered.recoveryNotice, /user.authori[sz].*quiescence.*reconciliation.*preservation/i);
  const second = await ok(a, 'claim', 'task', 'owner-c');
  assert.ok(second.generation > first.generation);
  assert.notEqual(second.token, first.token);
  await refused(a, ['complete', second.id, first.token]);
  await refused(b, ['release', second.id, second.token]);
  assert.equal((await ok(a, 'complete', second.id, second.token)).status, 'done');
});

test('bad IDs, ambiguous paths, and malformed declarations never create a ledger', options, async (t) => {
  const { a, db } = await fixture(t);
  for (const task of [
    { id: '../invalid', paths: ['src'] },
    { id: 'invalid\n', resources: ['lane'] },
    { id: 'missing-scope' },
    { id: 'empty-scope', paths: [], resources: [] },
    { id: 'unknown-field', paths: ['src'], owner: 'invented' },
    { id: 'absolute', paths: ['/src'] },
    { id: 'drive', paths: ['C:/src'] },
    { id: 'traversal', paths: ['src/../other'] },
    { id: 'backslash', paths: ['src\\file'] },
    { id: 'reserved', paths: ['src/.GIT/config'] },
    { id: 'duplicates', paths: ['src/File', 'SRC/file/'] },
    { id: 'duplicate-resources', resources: ['lane', 'lane'] },
    { id: 'not-an-array', paths: 'src' },
  ]) {
    await refused(a, ['enqueue'], JSON.stringify(task));
  }
  await refused(a, ['enqueue'], '{');
  await refused(a, ['enqueue'], ' '.repeat(65_537) + '{}');
  assert.equal(existsSync(db), false);

  await enqueue(a, { id: 'valid', paths: ['Src/É/'] });
  await refused(a, ['claim', 'valid', 'invalid owner']);
  await refused(a, ['enqueue'], JSON.stringify({ id: 'valid', resources: ['lane'] }));
  assert.deepEqual((await ok(a, 'status')).tasks[0].paths, ['src/é']);
});

test('existing symlinks, nonregular targets and foreign schemas are refused', options, async (t) => {
  const { a, db } = await fixture(t);
  const absentTarget = `${db}-unrelated`;
  symlinkSync(absentTarget, db);
  assert.equal((await refused(a, ['status'])).error, 'unsafe_ledger');
  assert.equal(
    (await refused(a, ['enqueue'], JSON.stringify({ id: 'valid', resources: ['lane'] }))).error,
    'unsafe_ledger',
  );
  assert.equal(existsSync(absentTarget), false);
  unlinkSync(db);

  mkdirSync(db);
  assert.equal((await refused(a, ['status'])).error, 'unsafe_ledger');
  rmSync(db, { recursive: true });

  const connection = new DatabaseSync(db);
  try {
    connection.exec('CREATE TABLE unrelated (secret TEXT)');
    connection.prepare('INSERT INTO unrelated VALUES (?)').run('never print this');
  } finally {
    connection.close();
  }
  const before = readFileSync(db);
  assert.equal((await refused(a, ['status'])).error, 'incompatible_ledger');
  assert.equal(
    (await refused(a, ['enqueue'], JSON.stringify({ id: 'valid', resources: ['lane'] }))).error,
    'incompatible_ledger',
  );
  assert.deepEqual(readFileSync(db), before);
});

test('moving an active worktree does not transfer its grant', options, async (t) => {
  const { primary, a, git } = await fixture(t);
  const moved = `${a}-moved`;
  await enqueue(a, { id: 'task', paths: ['src'] });
  const claim = await ok(a, 'claim', 'task', 'owner-a');

  await git('-C', primary, 'worktree', 'move', a, moved);
  await refused(moved, ['heartbeat', claim.id, claim.token]);
  assert.equal((await ok(primary, 'status')).tasks[0].worktree, claim.worktree);
});

test('even a known ledger schema cannot opt into WAL', options, async (t) => {
  const { a, db } = await fixture(t);
  await enqueue(a, { id: 'task', paths: ['src'] });
  const connection = new DatabaseSync(db);
  try {
    connection.exec('PRAGMA journal_mode = WAL;');
  } finally {
    connection.close();
  }
  assert.equal(existsSync(`${db}-wal`), false);
  assert.equal((await refused(a, ['status'])).error, 'incompatible_ledger');
  assert.equal((await refused(a, ['claim', 'task', 'owner-a'])).error, 'incompatible_ledger');
  assert.equal(existsSync(`${db}-wal`), false);
});
