import { constants, closeSync, fstatSync, openSync, readFileSync, readSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';

const LIMIT = 64 * 1024;

function readReport() {
  const fd = openSync('report.json', constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
  try {
    const stat = fstatSync(fd);
    if (!stat.isFile() || stat.size > LIMIT) throw new Error('invalid report file');
    const bytes = Buffer.alloc(LIMIT + 1);
    let length = 0;
    while (length < bytes.length) {
      const read = readSync(fd, bytes, length, bytes.length - length, null);
      if (!read) break;
      length += read;
    }
    if (length > LIMIT) throw new Error('oversize report');
    const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes.subarray(0, length));
    const value = JSON.parse(text);
    // Every colon outside a JSON string is an object-member separator.
    const separators = [...text.matchAll(/"(?:\\.|[^"\\])*"|(:)/gs)].filter(match => match[1]).length;
    let members = 0;
    const pending = [value];
    while (pending.length) {
      const current = pending.pop();
      if (!current || typeof current !== 'object') continue;
      if (!Array.isArray(current)) members += Object.keys(current).length;
      for (const child of Object.values(current)) pending.push(child);
    }
    if (members !== separators) throw new Error('ambiguous report');
    return value;
  } finally {
    closeSync(fd);
  }
}

export function gradeLineageReport(answer) {
  const { protocolVersion } = JSON.parse(readFileSync(0, 'utf8'));
  if (protocolVersion !== 1) throw new Error('unsupported oracle protocol');
  const expected = JSON.parse(readFileSync(answer, 'utf8'));
  let passed = false;
  try {
    passed = isDeepStrictEqual(readReport(), expected);
  } catch {
    // Missing or malformed deliverables fail without retaining their contents.
  }
  process.stdout.write(`${JSON.stringify({ passed })}\n`);
}
