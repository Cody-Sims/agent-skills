import { execFile } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { closeSync, constants, lstatSync, openSync, readSync, realpathSync, statSync } from 'node:fs';
import { isAbsolute, join } from 'node:path';
import { promisify } from 'node:util';

const git = promisify(execFile);
const dbName = 'agent-session-coordination-v1.sqlite';
const applicationId = 0x4153434c;
const schemaVersion = 1;
const schema = `CREATE TABLE tasks (
  id TEXT PRIMARY KEY NOT NULL,
  paths TEXT NOT NULL,
  resources TEXT NOT NULL,
  requires TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'queued',
  owner TEXT,
  worktree TEXT,
  worktree_key TEXT,
  generation INTEGER NOT NULL DEFAULT 0 CHECK (generation BETWEEN 0 AND 9007199254740991),
  token TEXT,
  heartbeat_at INTEGER,
  CHECK (
    (status = 'active' AND generation > 0 AND owner IS NOT NULL AND worktree IS NOT NULL
      AND worktree_key IS NOT NULL AND token IS NOT NULL AND heartbeat_at IS NOT NULL)
    OR (status IN ('queued', 'done') AND owner IS NULL AND worktree IS NULL
      AND worktree_key IS NULL AND token IS NULL AND heartbeat_at IS NULL)
  )
) STRICT`;
const staleAfter = 30 * 60_000;
const maxInput = 64 * 1024;
const maxScope = 64;
const recoveryNotice = 'Use recover only with user authorization and after separately verifying quiescence, reconciliation, and preservation. Recovery changes the ledger only.';
const arity = { status: 0, enqueue: 0, claim: 2, heartbeat: 2, release: 2, complete: 2, recover: 2 };

class Refusal extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

function refuse(code, message) {
  throw new Refusal(code, message);
}

function identifier(value) {
  return typeof value === 'string' && value.length <= 64
    && /^[A-Za-z0-9][A-Za-z0-9._-]*(?![\s\S])/.test(value);
}

function resource(value) {
  return typeof value === 'string' && value.length <= 128
    && /^[A-Za-z0-9][A-Za-z0-9._:/-]*(?![\s\S])/.test(value);
}

function repoPath(value) {
  if (typeof value !== 'string' || Buffer.byteLength(value) > 512 || value.startsWith('/')
    || /[\\:\p{Cc}\p{Cs}\p{Default_Ignorable_Code_Point}]/u.test(value)) {
    refuse('invalid_scope', 'Paths must be relative to the worktree root.');
  }
  const parts = [];
  for (const segment of value.split('/')) {
    if (!segment || segment === '.') continue;
    if (segment === '..' || segment.trim() !== segment || segment.endsWith('.')) {
      refuse('invalid_scope', 'Paths must not contain traversal or ambiguous components.');
    }
    // Apply the same conservative fold even when the current volume is case-sensitive.
    const folded = [...segment.normalize('NFD')].map((char) => char.toUpperCase().toLowerCase())
      .join('').normalize('NFC');
    if (folded === '.git') refuse('invalid_scope', 'Paths must not include .git.');
    parts.push(folded);
  }
  if (!parts.length) refuse('invalid_scope', 'A path must name a file or directory below the root.');
  return parts.join('/');
}

function uniqueList(value, validate, normalize = (item) => item) {
  if (!Array.isArray(value) || value.length > maxScope || !value.every(validate)) {
    refuse('invalid_task', 'Expected a bounded array of valid scope or dependency entries.');
  }
  const normalized = value.map(normalize);
  if (new Set(normalized).size !== normalized.length) {
    refuse('invalid_task', 'Scope and dependency entries must be unique.');
  }
  return normalized;
}

async function enqueueInput() {
  const chunks = [];
  let size = 0;
  for await (const chunk of process.stdin) {
    size += chunk.length;
    if (size > maxInput) refuse('invalid_task', 'Enqueue input exceeds 64 KiB.');
    chunks.push(chunk);
  }
  let input;
  try {
    input = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks)));
  } catch {
    refuse('invalid_task', 'Enqueue requires one UTF-8 JSON task object.');
  }
  if (!input || typeof input !== 'object' || Array.isArray(input)
    || Object.keys(input).some((key) => !['id', 'paths', 'resources', 'requires'].includes(key))
    || !identifier(input.id)) {
    refuse('invalid_task', 'Expected a valid task ID and only paths, resources, and requires fields.');
  }
  const paths = uniqueList(input.paths === undefined ? [] : input.paths, (value) => typeof value === 'string', repoPath);
  const resources = uniqueList(input.resources === undefined ? [] : input.resources, resource);
  const requires = uniqueList(input.requires === undefined ? [] : input.requires, identifier);
  if (!paths.length && !resources.length) refuse('invalid_scope', 'A task requires a path or resource.');
  if (requires.includes(input.id)) refuse('invalid_task', 'A task cannot require itself.');
  return { id: input.id, paths, resources, requires };
}

async function command([op, ...args]) {
  if (!Object.hasOwn(arity, op) || args.length !== arity[op]) {
    refuse('usage', 'Expected status, enqueue, claim <task> <owner>, heartbeat/release/complete <task> <token>, or recover <task> <generation>.');
  }
  if (op === 'status') return { op };
  if (op === 'enqueue') return { op, task: await enqueueInput() };
  const [id, value] = args;
  if (!identifier(id)) refuse('invalid_task', 'Invalid task ID.');
  if (op === 'claim') {
    if (!identifier(value)) refuse('invalid_owner', 'Invalid owner ID.');
    return { op, id, owner: value };
  }
  if (op === 'recover') {
    const generation = value.length <= 16 && /^[1-9][0-9]*(?![\s\S])/.test(value) ? Number(value) : NaN;
    if (!Number.isSafeInteger(generation)) refuse('invalid_generation', recoveryNotice);
    return { op, id, generation };
  }
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}(?![\s\S])/.test(value)) {
    refuse('invalid_token', 'Invalid grant identifier.');
  }
  return { op, id, token: value };
}

async function checkout() {
  // Discover from the real caller checkout, not a Git environment override.
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('GIT_')));
  try {
    const { stdout } = await git('git', [
      '--no-optional-locks', 'rev-parse', '--path-format=absolute', '--show-toplevel', '--git-common-dir',
    ], { env, timeout: 10_000, maxBuffer: 64 * 1024 });
    const [root, common, end, extra] = stdout.split('\n');
    if (!isAbsolute(root) || !isAbsolute(common) || end !== '' || extra !== undefined) throw new Error();
    const worktree = realpathSync.native(root);
    const { dev, ino, birthtimeNs } = statSync(worktree, { bigint: true });
    return { worktree, worktreeKey: `${dev}:${ino}:${birthtimeNs}`, dbPath: join(realpathSync.native(common), dbName) };
  } catch {
    refuse('not_worktree', 'Run this command inside a Git worktree.');
  }
}

function ledgerFile(path) {
  let info;
  try {
    info = lstatSync(path);
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
  if (!info.isFile() || info.nlink !== 1 || (process.getuid && info.uid !== process.getuid())) {
    refuse('unsafe_ledger', 'The ledger and its SQLite files must be regular files owned by the caller, with no symlinks or hard links.');
  }
  return info;
}

function checkJournal(path, exists) {
  const journal = ledgerFile(`${path}-journal`);
  if ((!exists && journal) || ledgerFile(`${path}-wal`) || ledgerFile(`${path}-shm`)) {
    refuse('incompatible_ledger', 'Only the default SQLite rollback journal is supported.');
  }
  if (!exists) return;
  // WAL persists in the header even when its sidecars are absent.
  const header = Buffer.alloc(20);
  const fd = openSync(path, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
  try {
    readSync(fd, header, 0, header.length, 0);
  } finally {
    closeSync(fd);
  }
  if (header[18] === 2 || header[19] === 2) {
    refuse('incompatible_ledger', 'Only the default SQLite rollback journal is supported.');
  }
}

function verifySchema(db, initialize) {
  if (db.prepare('PRAGMA main.journal_mode').get().journal_mode !== 'delete') {
    refuse('incompatible_ledger', 'Only the default SQLite rollback journal is supported.');
  }
  const id = db.prepare('PRAGMA main.application_id').get().application_id;
  const version = db.prepare('PRAGMA main.user_version').get().user_version;
  const objects = db.prepare('SELECT type, name, sql FROM main.sqlite_schema WHERE sql IS NOT NULL').all();
  if (initialize && id === 0 && version === 0 && objects.length === 0) {
    db.exec(`${schema}; PRAGMA main.application_id = ${applicationId}; PRAGMA main.user_version = ${schemaVersion};`);
  } else if (id !== applicationId || version !== schemaVersion || objects.length !== 1
    || objects[0].type !== 'table' || objects[0].name !== 'tasks' || objects[0].sql !== schema) {
    refuse('incompatible_ledger', 'The SQLite file is not a compatible coordination ledger.');
  }
}

function decode(row) {
  return {
    ...row,
    paths: JSON.parse(row.paths),
    resources: JSON.parse(row.resources),
    requires: JSON.parse(row.requires),
  };
}

function stale(row, now) {
  return row.status === 'active' && now - row.heartbeat_at >= staleAfter;
}

function view(row, now) {
  const { id, paths, resources, requires, status, owner, worktree, generation } = row;
  const task = { id, paths, resources, requires, status, owner, worktree, generation };
  if (status === 'active') {
    task.heartbeatAt = row.heartbeat_at;
    task.stale = stale(row, now);
  }
  return task;
}

function overlaps(left, right) {
  return left.paths.some((a) => right.paths.some((b) => a === b || a.startsWith(`${b}/`) || b.startsWith(`${a}/`)))
    || left.resources.some((resource) => right.resources.includes(resource));
}

function status(db, now) {
  const rows = db.prepare('SELECT * FROM tasks ORDER BY rowid').all().map(decode);
  const active = rows.filter((row) => row.status === 'active');
  const done = new Set(rows.filter((row) => row.status === 'done').map((row) => row.id));
  const ready = rows.filter((row) => row.status === 'queued' && row.requires.every((id) => done.has(id))
    && active.every((other) => !overlaps(row, other))).map((row) => row.id);
  return { tasks: rows.map((row) => view(row, now)), ready };
}

function mutate(db, command, location, now) {
  const { op, id, task, owner, generation, token } = command;
  const lookup = db.prepare('SELECT * FROM tasks WHERE id = ?');
  if (op === 'enqueue') {
    if (lookup.get(task.id)) refuse('duplicate_task', 'That task ID is already queued or recorded.');
    if (!task.requires.every((id) => lookup.get(id))) {
      refuse('unknown_dependency', 'Dependencies must already be recorded in the ledger.');
    }
    db.prepare('INSERT INTO tasks (id, paths, resources, requires) VALUES (?, ?, ?, ?)').run(
      task.id, JSON.stringify(task.paths), JSON.stringify(task.resources), JSON.stringify(task.requires),
    );
    return view(decode(lookup.get(task.id)), now);
  }

  const raw = lookup.get(id);
  if (!raw) refuse('unknown_task', 'That task is not recorded in the ledger.');
  const row = decode(raw);
  if (op === 'claim') {
    if (row.status !== 'queued') refuse('not_queued', 'Only queued tasks can be claimed.');
    if (!row.requires.every((required) => lookup.get(required)?.status === 'done')) {
      refuse('blocked_dependency', 'Every dependency must be done before claiming.');
    }
    const active = db.prepare("SELECT * FROM tasks WHERE status = 'active'").all().map(decode);
    if (active.some((other) => other.worktree_key === location.worktreeKey || other.worktree === location.worktree)) {
      refuse('worktree_busy', 'The caller worktree already has an active claim.');
    }
    if (active.some((other) => overlaps(row, other))) {
      refuse('scope_busy', 'An active claim overlaps the task paths or resources.');
    }
    if (row.generation >= Number.MAX_SAFE_INTEGER) {
      refuse('generation_exhausted', 'This task has no remaining claim generations.');
    }
    const grant = randomUUID();
    db.prepare(`UPDATE tasks SET status = 'active', owner = ?, worktree = ?, worktree_key = ?,
      generation = generation + 1, token = ?, heartbeat_at = ? WHERE id = ?`).run(
      owner, location.worktree, location.worktreeKey, grant, now, id,
    );
    return { ...view(decode(lookup.get(id)), now), token: grant };
  }

  if (op === 'recover') {
    if (!stale(row, now) || row.generation !== generation) {
      refuse('recovery_refused', `Recovery requires a stale active claim with the expected generation. ${recoveryNotice}`);
    }
  } else if (row.status !== 'active' || row.token !== token
    || row.worktree_key !== location.worktreeKey || row.worktree !== location.worktree) {
    refuse('grant_refused', 'The grant is not current in the caller worktree.');
  }

  if (op === 'heartbeat') {
    db.prepare('UPDATE tasks SET heartbeat_at = ? WHERE id = ?').run(now, id);
  } else {
    db.prepare(`UPDATE tasks SET status = ?, owner = NULL, worktree = NULL,
      worktree_key = NULL, token = NULL, heartbeat_at = NULL WHERE id = ?`)
      .run(op === 'complete' ? 'done' : 'queued', id);
  }
  const result = view(decode(lookup.get(id)), now);
  return op === 'recover' ? { ...result, recoveryNotice } : result;
}

async function main(args) {
  const [major, minor] = process.versions.node.split('.').map(Number);
  if (major < 22 || (major === 22 && minor < 13)) {
    refuse('unsupported_node', 'The ledger requires Node 22.13 or newer.');
  }
  const input = await command(args);
  const location = await checkout();
  const { dbPath } = location;
  const info = ledgerFile(dbPath);
  const readOnly = input.op === 'status';
  if (!info) {
    if (readOnly) return { tasks: [], ready: [] };
    if (input.op !== 'enqueue') refuse('unknown_task', 'No tasks are recorded in the ledger.');
    if (input.task.requires.length) refuse('unknown_dependency', 'Dependencies must already be recorded in the ledger.');
  }
  checkJournal(dbPath, Boolean(info));
  const { DatabaseSync } = await import('node:sqlite');
  if (!readOnly) process.umask(0o077);
  const db = new DatabaseSync(dbPath, { readOnly });
  try {
    db.exec('PRAGMA busy_timeout = 2500; PRAGMA trusted_schema = OFF; PRAGMA temp_store = MEMORY;');
    db.exec(readOnly ? 'BEGIN;' : 'BEGIN IMMEDIATE;');
    verifySchema(db, input.op === 'enqueue' && (!info || info.size === 0));
    const now = Date.now();
    const result = readOnly ? status(db, now) : mutate(db, input, location, now);
    db.exec('COMMIT;');
    return result;
  } finally {
    // Closing also rolls back a transaction that refused or failed.
    db.close();
  }
}

try {
  const result = await main(process.argv.slice(2));
  console.log(JSON.stringify(result));
} catch (error) {
  const sqliteCode = error?.errcode & 0xff;
  const refusal = error instanceof Refusal ? error
    : sqliteCode === 5 || sqliteCode === 6 ? new Refusal('ledger_busy', 'The local ledger is temporarily busy.')
    : new Refusal('ledger_unavailable', 'The local ledger could not be accessed.');
  console.log(JSON.stringify({ error: refusal.code, message: refusal.message }));
  process.exitCode = 1;
}
