#!/usr/bin/env node

// Static catalog health diagnostics CLI (N6 lexical description collision audit
// and N7 context-budget, negative-boundary, and progressive-disclosure audit).
// Read-only and report-only. Zero external dependencies.

import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import {
  DEFAULT_COLLISION_THRESHOLD,
  analyzeCatalogHealth,
  formatCatalogHealthText,
} from './lib/catalog-health.mjs';

const REPOSITORY_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const HELP = `Usage: node scripts/check-catalog-health.mjs [options]

Static report-only catalog health diagnostics (N6 collision & N7 context budget).

Options:
  --json                       Emit deterministic JSON report to stdout
  --root <dir>                 Repository root containing skills/ (default: repo root)
  --collision-threshold <num>  Pairwise collision flag threshold in [0, 1] (default: ${DEFAULT_COLLISION_THRESHOLD})
  --help, -h                   Show this help text and exit
`;

export function parseArguments(args) {
  const options = {
    json: false,
    root: REPOSITORY_ROOT,
    collisionThreshold: DEFAULT_COLLISION_THRESHOLD,
    help: false,
  };

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === '--help' || arg === '-h') {
      options.help = true;
    } else if (arg === '--json') {
      options.json = true;
    } else if (arg === '--root') {
      const value = args[i + 1];
      if (!value || value.startsWith('--')) {
        throw new Error('--root requires a directory path.');
      }
      options.root = resolve(value);
      i += 1;
    } else if (arg === '--collision-threshold') {
      const value = args[i + 1];
      if (value === undefined || value.trim() === '') {
        throw new Error('--collision-threshold requires a number in [0, 1].');
      }
      const parsed = Number(value);
      if (!Number.isFinite(parsed) || parsed < 0 || parsed > 1) {
        throw new Error(`--collision-threshold must be a finite number in [0, 1], got "${value}".`);
      }
      options.collisionThreshold = parsed;
      i += 1;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return options;
}

export function runCli(args = process.argv.slice(2)) {
  const options = parseArguments(args);
  if (options.help) {
    process.stdout.write(HELP);
    return 0;
  }

  const report = analyzeCatalogHealth({
    root: options.root,
    collisionThreshold: options.collisionThreshold,
  });

  if (options.json) {
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
  } else {
    process.stdout.write(`${formatCatalogHealthText(report)}\n`);
  }
  return report.parseErrors.length > 0 ? 1 : 0;
}

const isEntryPoint = typeof process.argv[1] === 'string'
  && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;

if (isEntryPoint) {
  try {
    process.exitCode = runCli();
  } catch (error) {
    process.stderr.write(`error: ${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
  }
}
