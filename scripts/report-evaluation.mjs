#!/usr/bin/env node

import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';

import { buildEvaluationReport } from './lib/evaluation-report.mjs';

function main() {
  const { values } = parseArgs({
    options: {
      suite: { type: 'string', multiple: true },
      result: { type: 'string', multiple: true },
    },
  });
  for (const flag of ['suite', 'result']) {
    if (values[flag]?.length !== 1 || !values[flag][0].trim()) {
      throw new Error(`--${flag} requires exactly one JSON file path.`);
    }
  }
  const suite = JSON.parse(readFileSync(values.suite[0], 'utf8'));
  const result = JSON.parse(readFileSync(values.result[0], 'utf8'));
  console.log(JSON.stringify(buildEvaluationReport(suite, result), null, 2));
}

try {
  main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
