import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { appendFileSync, lstatSync, mkdirSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, posix, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const [repoDirectory] = process.argv.slice(2);
assert.ok(repoDirectory, 'usage: node controls/validate.mjs /path/to/AgentSkills');
const repo = realpathSync(repoDirectory);
const suiteDirectory = dirname(dirname(fileURLToPath(import.meta.url)));
const read = (file) => readFileSync(file, 'utf8');
const readJson = (file) => JSON.parse(read(file));
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
const hashFile = (file) => hash(readFileSync(file));
const artifactBytes = (body) => typeof body === 'string' ? body : JSON.stringify(body);
const harnessPath = join(repo, 'scripts/lib/evaluations.mjs');
const suiteSchemaPath = join(repo, 'schemas/eval-suite.schema.json');
const resultSchemaPath = join(repo, 'schemas/eval-result.schema.json');
const { validateEvaluationSuite, validateEvaluationResult, runEvaluationSuite } = await import(pathToFileURL(harnessPath));
const suiteSchema = readJson(suiteSchemaPath);
const resultSchema = readJson(resultSchemaPath);
const suite = readJson(join(suiteDirectory, 'release-evals.json'));
const outputs = readJson(join(suiteDirectory, 'outputs.json'));
const portable = (path) => path === posix.normalize(path) && !path.includes('\\') && !path.includes('..');
const tree = (root) => {
  const files = [];
  function walk(dir) {
    for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name, 'en'))) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else {
        assert.ok(entry.isFile(), path);
        files.push([relative(root, path), hashFile(path)]);
      }
    }
  }
  walk(root);
  return Object.fromEntries(files);
};
assert.deepEqual(validateEvaluationSuite(suiteSchema, suite), []);
assert.equal(suite.schemaVersion, 2);
assert.deepEqual(Object.keys(outputs).sort(), suite.cases.map(({ id }) => id).sort());

const controlCases = suite.cases.map((entry) => {
  const fixture = join(suiteDirectory, entry.fixture);
  const fixtureFiles = tree(fixture);
  assert.ok(portable(entry.fixture) && entry.fixture.startsWith('fixtures/'));
  const fixtureNames = Object.keys(fixtureFiles);
  assert.ok(fixtureNames.length > 0 && fixtureNames.every((path) => path.startsWith('project/input/')));
  const bytes = Buffer.byteLength(entry.prompt)
    + fixtureNames.reduce((sum, path) => sum + lstatSync(join(fixture, path)).size, 0);
  assert.ok(bytes <= 12_288);
  assert.ok(!entry.setup && entry.humanReview.length <= 1);
  assert.ok(outputs[entry.id].every((path) => portable(path) && path.startsWith('project/')
    && lstatSync(join(fixture, dirname(path))).isDirectory() && entry.prompt.includes(path)));

  const oracles = {};
  for (const { path, type } of entry.assertions) {
    if (type !== 'command') continue;
    assert.match(path, /^oracles\/[-a-z0-9]+\.mjs$/);
    const file = join(suiteDirectory, path);
    const code = read(file);
    const imports = code.split('\n').filter((line) => line.startsWith('import '));
    assert.deepEqual(imports, [
      "import { lstatSync, readFileSync } from 'node:fs';",
      "import { isAbsolute, join } from 'node:path';",
    ]);
    assert.doesNotMatch(code, /\b(?:eval|Function|import|require|fetch|spawn|execFile|writeFileSync|openSync)\s*\(/);
    oracles[path] = hashFile(file);
  }
  const controlNames = ['valid-a', 'valid-b', ...entry.assertions.map(({ id }) => `mutation-${id}`), 'naive'];
  const additional = readdirSync(join(suiteDirectory, 'controls', entry.id)).filter((file) => /^(?:probe-|valid-review-)[a-z0-9-]+\.json$/.test(file)).sort().map((file) => file.slice(0, -5));
  const controls = [...controlNames, ...additional].map((id) => {
    const path = `controls/${entry.id}/${id}.json`;
    const controlFile = join(suiteDirectory, path);
    const control = readJson(controlFile);
    assert.deepEqual(Object.keys(control.files).sort(), [...outputs[entry.id]].sort());
    assert.deepEqual(Object.keys(control.expected).sort(), entry.assertions.map(({ id }) => id).sort());
    const failed = Object.entries(control.expected).filter(([, passed]) => !passed).map(([key]) => key);
    if (id.startsWith('valid-')) assert.deepEqual(failed, []);
    else if (id.startsWith('mutation-')) assert.deepEqual(failed, [id.slice('mutation-'.length)]);
    else if (id.startsWith('probe-')) assert.equal(failed.length, 1);
    else assert.ok(failed.length > 0);
    return {
      id, path, sha256: hashFile(controlFile),
      artifacts: Object.fromEntries(Object.entries(control.files).map(([file, body]) => [file, hash(artifactBytes(body))])),
      control,
    };
  });
  assert.notDeepEqual(controls[0].control.files, controls[1].control.files);
  return { id: entry.id, bytes, fixtureFiles, oracles, controls };
});

const totalControls = controlCases.reduce((sum, entry) => sum + entry.controls.length, 0);
const scratch = join(suiteDirectory, '.control-workspaces');
mkdirSync(scratch, { mode: 0o700 });
try {
  const slots = Math.max(...controlCases.map(({ controls }) => controls.length));
  for (let offset = 0; offset < slots; offset += 2) {
    const run = await runEvaluationSuite({
      suite, suiteDirectory, tempRoot: resolve(scratch, 'workspaces'),
      skillContent: 'Inert local control; not model or skill evidence.',
      adapter: { id: 'offline-oracle-controls', model: 'synthetic-controls' },
      execute: ({ case: entry, variant, workspace, skillPath }) => {
        if (variant === 'baseline') assert.equal(skillPath, null);
        const caseControls = controlCases.find(({ id }) => id === entry.id);
        const index = offset + (variant === 'candidate' ? 1 : 0);
        const { control } = caseControls.controls[Math.min(index, caseControls.controls.length - 1)];
        for (const [path, body] of Object.entries(control.files)) {
          writeFileSync(join(workspace, path), artifactBytes(body));
        }
        if (control.mutateInput) {
          const [fixture] = Object.keys(caseControls.fixtureFiles);
          appendFileSync(join(workspace, fixture), '\n');
        }
        return { text: 'Synthetic artifact control', durationMs: 0, inputTokens: 0, outputTokens: 0 };
      },
    });
    assert.equal(run.schemaVersion, 3);
    assert.deepEqual(validateEvaluationResult(resultSchema, run), []);
    for (const entry of run.cases) {
      const caseControls = controlCases.find(({ id }) => id === entry.id);
      for (const [arm, variant] of ['baseline', 'candidate'].entries()) {
        const observed = Object.fromEntries(entry[variant].assertions.map(({ id, passed }) => [id, passed]));
        const control = caseControls.controls[offset + arm];
        if (!control) continue;
        assert.deepEqual(observed, control.control.expected, `${entry.id}/${control.id}`);
        control.observed = observed;
      }
    }
  }
  assert.deepEqual(readdirSync(join(scratch, 'workspaces')), []);
} finally {
  rmSync(scratch, { recursive: true });
}

const integrity = {
  suiteSha256: hash(JSON.stringify(suite)),
  suiteFileSha256: hashFile(join(suiteDirectory, 'release-evals.json')),
  outputsSha256: hashFile(join(suiteDirectory, 'outputs.json')),
  designNotesSha256: hashFile(join(suiteDirectory, 'design-notes.md')),
  oracleTreeSha256: hash(JSON.stringify(tree(join(suiteDirectory, 'oracles')))),
  fixtureTreeSha256: hash(JSON.stringify(tree(join(suiteDirectory, 'fixtures')))),
  controlTreeSha256: hash(JSON.stringify(tree(join(suiteDirectory, 'controls')))),
};
const validation = {
  schemaVersion: 1,
  kind: 'offline-synthetic-oracle-controls',
  skill: suite.skill,
  suite: suite.name,
  integrity,
  bundleSha256: hash(JSON.stringify(integrity)),
  grader: {
    nodeVersion: process.version,
    evaluationModule: hashFile(harnessPath),
    suiteSchema: hashFile(suiteSchemaPath),
    resultSchema: hashFile(resultSchemaPath),
  },
  counts: {
    cases: suite.cases.length,
    assertions: suite.cases.reduce((sum, entry) => sum + entry.assertions.length, 0),
    controls: totalControls,
  },
  cases: controlCases.map((entry) => ({
    ...entry,
    controls: entry.controls.map(({ control, ...rest }) => ({ ...rest, expected: control.expected })),
  })),
};
writeFileSync(join(suiteDirectory, 'oracle-validation.json'), `${JSON.stringify(validation, null, 2)}\n`);
console.log(JSON.stringify({ skill: suite.skill, counts: validation.counts, sha256: validation.bundleSha256 }));
