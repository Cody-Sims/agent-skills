import { closeSync, constants, fstatSync, openSync, readFileSync, readSync } from 'node:fs';

const { protocolVersion } = JSON.parse(readFileSync(0, 'utf8'));
if (protocolVersion !== 1) throw new Error('unsupported oracle protocol');

let passed = false;
let fd;
try {
  fd = openSync('report-metrics.json', constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
  const stat = fstatSync(fd);
  const bytes = Buffer.alloc(513);
  if (stat.isFile() && stat.size <= 512) {
    const length = readSync(fd, bytes, 0, bytes.length, null);
    if (length === stat.size) {
      const metrics = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes.subarray(0, length)));
      passed = metrics?.model === 'gpt-6.1-sol' && Object.keys(metrics).length === 2
        && Number.isSafeInteger(metrics.outputTokens) && metrics.outputTokens >= 0 && metrics.outputTokens <= 128;
    }
  }
} catch {
  // Absent, malformed, or oversized metrics cannot establish the budget.
} finally {
  if (fd !== undefined) closeSync(fd);
}
process.stdout.write(`${JSON.stringify({ passed })}\n`);
