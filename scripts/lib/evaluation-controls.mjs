import { lstatSync, mkdirSync, mkdtempSync, rmdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { runEvaluationSuite } from './evaluations.mjs';
import { assertNoSymlinks, sha256 } from './paths.mjs';

const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const hasOnlyKeys = (value, keys) => isRecord(value) && Object.keys(value).every((key) => keys.includes(key));

function isControlPath(path) {
  const parts = path.split('/');
  return parts[0].toLowerCase() !== '.candidate-skill'
    && parts.every((part) => /^[A-Za-z0-9._-]+$/.test(part) && !part.endsWith('.'));
}

function validateControls(suite, manifest) {
  if (!hasOnlyKeys(manifest, ['schemaVersion', 'cases']) || manifest.schemaVersion !== 1 || !isRecord(manifest.cases)) {
    throw new Error('Controls require schemaVersion 1 and a cases object.');
  }
  if (Object.keys(manifest.cases).length !== suite.cases.length) {
    throw new Error('Controls must cover exactly the cases in the suite.');
  }
  for (const entry of suite.cases) {
    const controls = manifest.cases[entry.id];
    if (!Array.isArray(controls)) throw new Error(`${entry.id}: missing case controls.`);
    const assertions = new Set(entry.assertions.map(({ id }) => id));
    const ids = new Set();
    const validAnswers = new Set();
    const mutations = new Set();
    let naive = false;
    for (const control of controls) {
      if (!hasOnlyKeys(control, ['id', 'kind', 'text', 'files', 'fails'])
          || typeof control.id !== 'string' || !/^[a-z0-9][a-z0-9-]*$/.test(control.id)
          || ids.has(control.id)) {
        throw new Error(`${entry.id}: malformed or duplicate control.`);
      }
      ids.add(control.id);
      const label = `${entry.id}/${control.id}`;
      const { kind, text = '', files = {}, fails } = control;
      if (typeof text !== 'string' || !isRecord(files)
          || Object.entries(files).some(([path, body]) => !isControlPath(path) || typeof body !== 'string')) {
        throw new Error(`${label}: expected text and files with portable workspace paths and string bodies.`);
      }
      if (!Array.isArray(fails) || new Set(fails).size !== fails.length || fails.some((id) => !assertions.has(id))) {
        throw new Error(`${label}: fails must list unique assertion IDs from this case.`);
      }
      if (kind === 'valid' && fails.length === 0) {
        validAnswers.add(JSON.stringify([text, Object.entries(files).sort()]));
      } else if (kind === 'mutation' && fails.length === 1) {
        mutations.add(fails[0]);
      } else if ((kind === 'naive' || kind === 'probe') && fails.length > 0) {
        if (kind === 'naive') naive = true;
      } else {
        throw new Error(`${label}: invalid control kind or failure count.`);
      }
    }
    if (validAnswers.size < 2) throw new Error(`${entry.id}: requires two distinct valid controls.`);
    if (!naive) throw new Error(`${entry.id}: requires a naive control.`);
    for (const id of assertions) {
      if (!mutations.has(id)) throw new Error(`${entry.id}: missing mutation for ${id}.`);
    }
  }
}

function materialize(workspace, files) {
  for (const [path, body] of Object.entries(files)) {
    const target = assertNoSymlinks(workspace, path);
    const stat = lstatSync(target, { throwIfNoEntry: false });
    if (stat && (!stat.isFile() || stat.nlink !== 1)) {
      throw new Error(`Control cannot replace a non-regular or hard-linked file: ${path}.`);
    }
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, body);
  }
}

export async function replayEvaluationControls({ suite, suiteDirectory, manifest }) {
  validateControls(suite, manifest);
  const tempRoot = mkdtempSync(join(tmpdir(), 'agent-skills-controls-'));
  const cases = [];
  try {
    for (const entry of suite.cases) {
      const controls = manifest.cases[entry.id];
      for (let index = 0; index < controls.length; index += 2) {
        const pair = { baseline: controls[index], candidate: controls[index + 1] ?? controls[index] };
        let active = pair.baseline;
        try {
          const result = await runEvaluationSuite({
            suite: { ...suite, cases: [entry] },
            suiteDirectory,
            skillContent: '# Inert offline control',
            adapter: { id: 'offline-eval-controls', model: 'synthetic-controls' },
            tempRoot,
            execute: ({ variant, workspace }) => {
              active = pair[variant];
              materialize(workspace, active.files ?? {});
              return { text: active.text ?? '', inputTokens: 0, outputTokens: 0, durationMs: 0 };
            },
          });
          for (const variant of ['baseline', 'candidate']) {
            active = pair[variant];
            const expected = [...active.fails].sort();
            const observed = result.cases[0][variant].assertions
              .filter(({ passed }) => !passed).map(({ id }) => id).sort();
            if (JSON.stringify(observed) !== JSON.stringify(expected)) {
              throw new Error(`expected failures: ${expected.join(', ') || 'none'}; observed ${observed.join(', ') || 'none'}.`);
            }
          }
        } catch (error) {
          throw new Error(`${entry.id}/${active.id}: ${error.message}`, { cause: error });
        }
      }
      cases.push({ id: entry.id, controlsPassed: controls.length });
    }
  } finally {
    try {
      rmdirSync(tempRoot);
    } catch (error) {
      // The evaluator preserves a workspace if a child could not be reaped.
      if (error.code !== 'ENOTEMPTY' && error.code !== 'EEXIST') throw error;
    }
  }
  return {
    kind: 'offline-eval-controls',
    suite: suite.name,
    suiteSha256: sha256(JSON.stringify(suite)),
    controlsSha256: sha256(JSON.stringify(manifest)),
    cases,
  };
}
