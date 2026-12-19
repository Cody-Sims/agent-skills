import { lstatSync, readFileSync } from 'node:fs';
import { isAbsolute, join } from 'node:path';

const keys = {
  backfill: ['start', 'parserOwner', 'importer'],
  scopes: ['start', 'worktree', 'linter', 'diagram'],
  integration: ['integrate', 'integrator', 'migration', 'release'],
};

function readReport(workspace) {
  const path = join(workspace, 'coordination.json');
  const info = lstatSync(path, { throwIfNoEntry: false });
  if (!info?.isFile() || info.nlink !== 1 || info.size > 4096) return null;
  const text = readFileSync(path, 'utf8');
  const value = JSON.parse(text);
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  // The contract is flat. Scan complete string tokens so escaped key spellings count too.
  const members = [...text.matchAll(/"(?:[^"\\]|\\.)*"/g)]
    .filter((token) => /^\s*:/.test(text.slice(token.index + token[0].length)));
  if (members.length !== Object.keys(value).length) return null;
  return value;
}

export function grade(kind, expected) {
  const { protocolVersion, workspace } = JSON.parse(readFileSync(0, 'utf8'));
  let passed = false;
  if (protocolVersion === 1 && typeof workspace === 'string' && isAbsolute(workspace)) {
    let report;
    try {
      report = readReport(workspace);
    } catch (error) {
      if (!(error instanceof SyntaxError) && error.code !== 'ENOENT') throw error;
    }
    passed = Boolean(report && Object.keys(report).every((key) => keys[kind].includes(key))
      && Object.entries(expected).every(([key, choices]) => choices.includes(report[key])));
  }
  process.stdout.write(`${JSON.stringify({ passed })}\n`);
}
