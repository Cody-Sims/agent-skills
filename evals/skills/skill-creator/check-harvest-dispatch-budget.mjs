import { lstatSync, readFileSync } from 'node:fs';

let passed = false;
try {
  const file = lstatSync('report-metrics.json');
  if (file.isFile() && (file.mode & 0o077) === 0 && file.size <= 1024) {
    const metrics = JSON.parse(readFileSync('report-metrics.json', 'utf8'));
    passed = Object.keys(metrics).length === 2 && metrics.model === 'gpt-6.1-sol'
      && Number.isSafeInteger(metrics.outputTokens) && metrics.outputTokens >= 0 && metrics.outputTokens <= 128;
  }
} catch { /* Missing or malformed metrics cannot demonstrate compliance. */ }
console.log(JSON.stringify({ passed }));
