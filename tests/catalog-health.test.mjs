import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

import {
  DEFAULT_COLLISION_THRESHOLD,
  analyzeCatalogHealth,
  computeDescriptionCollision,
  hasExplicitNegativeBoundary,
} from '../scripts/lib/catalog-health.mjs';

const cliPath = resolve('scripts/check-catalog-health.mjs');
let sequence = 0;

async function createCatalogFixture(t, skills) {
  const root = resolve(`tests/fixtures/catalog-health/run-${process.pid}-${sequence++}`);
  const skillsDir = resolve(root, 'skills');
  await mkdir(skillsDir, { recursive: true });
  t.after(() => rm(root, { recursive: true, force: true }));

  for (const skill of skills) {
    const dir = resolve(skillsDir, skill.name);
    await mkdir(dir, { recursive: true });
    const body = skill.body ?? `# ${skill.name}\n\nConcise workflow instructions.\n`;
    const content = [
      '---',
      `name: ${skill.name}`,
      `description: ${JSON.stringify(skill.description)}`,
      'license: MIT',
      '---',
      '',
      body,
    ].join('\n');
    await writeFile(resolve(dir, 'SKILL.md'), content, 'utf8');

    if (skill.references) {
      for (const [relPath, refContent] of Object.entries(skill.references)) {
        const abs = resolve(dir, 'references', relPath);
        await mkdir(resolve(abs, '..'), { recursive: true });
        await writeFile(abs, refContent, 'utf8');
      }
    }
  }
  return root;
}

test('computeDescriptionCollision scores identical, colliding, disjoint, and disambiguated pairs deterministically', () => {
  const desc = 'Audits database migration scripts for rollback safety and lock contention. Use when reviewing schema migrations or SQL rollouts; not for query tuning.';
  const identical = computeDescriptionCollision(desc, desc);
  assert.equal(identical.score, 1);
  assert.equal(identical.tokenJaccard, 1);
  assert.equal(identical.bigramJaccard, 1);
  assert.equal(identical.triggerOverlap, 1);

  const colliding = computeDescriptionCollision(
    'Reviews database migration scripts for lock contention and rollback safety. Use when reviewing schema migrations or SQL rollouts; not for ORM code.',
    desc,
  );
  assert.ok(colliding.score >= DEFAULT_COLLISION_THRESHOLD, `expected score >= ${DEFAULT_COLLISION_THRESHOLD}, got ${colliding.score}`);
  assert.ok(colliding.sharedTokens.includes('migrations'));
  assert.ok(colliding.sharedBigrams.includes('rollback safety'));
  assert.ok(colliding.sharedTriggerPhrases.includes('reviewing schema migrations'));

  const disjoint = computeDescriptionCollision(
    desc,
    'Formats vector icons and sprite sheets for packaging. Use when exporting SVG assets; not for raster photos.',
  );
  assert.equal(disjoint.score, 0);
  assert.deepEqual(disjoint.sharedTokens, []);

  // Negative clauses referencing a neighbor should not inflate collision score.
  const neighborA = 'Audits authentication controls and threat models. Use when finding exploitable vulnerabilities; not for routine style checks or formatting lint.';
  const neighborB = 'Checks formatting lint and routine style rules. Use when fixing lint warnings; not for auditing authentication controls or threat models.';
  const disambiguated = computeDescriptionCollision(neighborA, neighborB);
  assert.equal(disambiguated.score, 0);
});

test('hasExplicitNegativeBoundary detects required negative boundary phrasings', () => {
  for (const phrase of ['not for', 'unlike', 'avoid', 'instead of']) {
    const res = hasExplicitNegativeBoundary(`Handles deployment checks. Use when releasing builds; ${phrase} local unit tests.`);
    assert.equal(res.hasNegativeBoundary, true, phrase);
    assert.ok(res.matches.includes(phrase));
  }
  const missing = hasExplicitNegativeBoundary('Handles deployment checks. Use when releasing builds or verifying artifacts.');
  assert.equal(missing.hasNegativeBoundary, false);
  assert.deepEqual(missing.matches, []);
});

test('analyzeCatalogHealth flags seeded collisions, missing boundaries, body budgets, and reference issues', async (t) => {
  const longBody = Array.from({ length: 505 }, (_, i) => `Line ${i + 1}: procedural step.`).join('\n');
  const longRefNoToc = Array.from({ length: 105 }, (_, i) => `Detail line ${i + 1}`).join('\n');
  const root = await createCatalogFixture(t, [
    {
      name: 'alpha-deploy',
      description: 'Validates release pipelines and deployment manifests for production rollouts. Use when checking deployment manifests or release pipelines; not for local linting.',
      body: '# Alpha\n\nSee [guide](references/guide.md) and [missing](references/missing.md).\n',
      references: {
        'guide.md': '# Guide\n\nShort reference.\n',
        'orphan.md': '# Orphan\n\nUnlinked file.\n',
        'nested/deep.md': '# Deep\n\nToo deep.\n',
        'long-no-toc.md': longRefNoToc,
      },
    },
    {
      name: 'beta-deploy',
      description: 'Checks release pipelines and deployment manifests for staging rollouts. Use when checking deployment manifests or release pipelines.',
      body: longBody,
    },
    {
      name: 'gamma-icons',
      description: 'Optimizes vector icons and sprite sheets. Use when compressing SVG bundles; unlike raster editors.',
    },
  ]);

  const report = analyzeCatalogHealth({ root, collisionThreshold: 0.35 });
  assert.equal(report.schemaVersion, 1);
  assert.equal(report.reportOnly, true);
  assert.equal(report.skillCount, 3);
  assert.deepEqual(report.parseErrors, []);

  // N6 collision detection
  assert.equal(report.collisions.totalPairsEvaluated, 3);
  assert.equal(report.collisions.flaggedCount, 1);
  assert.equal(report.collisions.flaggedPairs[0].skillA, 'alpha-deploy');
  assert.equal(report.collisions.flaggedPairs[0].skillB, 'beta-deploy');
  assert.ok(report.collisions.flaggedPairs[0].score >= 0.35);

  // Higher threshold unflags the pair deterministically
  const stricter = analyzeCatalogHealth({ root, collisionThreshold: 0.99 });
  assert.equal(stricter.collisions.flaggedCount, 0);

  // N7 Level 1 budgets
  assert.ok(report.budget.level1.totalBytes > 0);
  assert.ok(report.budget.level1.totalEstimatedTokens > 0);
  assert.equal(report.budget.level1.hostBudgets.codexListingCapChars.limit, 8000);
  assert.equal(report.budget.level1.hostBudgets.codexListingCapChars.withinBudget, true);
  assert.equal(report.budget.level1.hostBudgets.context128kOnePercentTokens.limit, 1280);
  assert.equal(report.budget.level1.hostBudgets.context200kOnePercentTokens.limit, 2000);

  // N7 Missing negative boundary
  assert.deepEqual(report.budget.skillsMissingNegativeBoundary, ['beta-deploy']);

  // N7 Level 2 body over-budget
  assert.equal(report.budget.overBudgetBodies.length, 1);
  assert.equal(report.budget.overBudgetBodies[0].name, 'beta-deploy');
  assert.equal(report.budget.overBudgetBodies[0].status, 'over-budget');
  assert.ok(report.budget.overBudgetBodies[0].lines > 500);

  // N7 Reference checks
  assert.equal(report.budget.referenceIssues.length, 1);
  const alphaRefIssue = report.budget.referenceIssues[0];
  assert.equal(alphaRefIssue.name, 'alpha-deploy');
  assert.equal(alphaRefIssue.brokenReferenceLinks.length, 1);
  assert.equal(alphaRefIssue.brokenReferenceLinks[0].target, 'references/missing.md');
  assert.ok(alphaRefIssue.unlinkedReferences.includes('references/orphan.md'));
  assert.deepEqual(alphaRefIssue.deepReferences, ['references/nested/deep.md']);
  assert.deepEqual(alphaRefIssue.missingTocReferences, ['references/long-no-toc.md']);
});

test('analyzeCatalogHealth detects exceeding Codex 8000-char listing cap', async (t) => {
  const skills = Array.from({ length: 12 }, (_, i) => ({
    name: `skill-budget-${i}`,
    description: `${`Budget test skill ${i} description. `.repeat(20)}Use when testing cap ${i}; not for real work.`,
  }));
  const root = await createCatalogFixture(t, skills);
  const report = analyzeCatalogHealth({ root });
  assert.equal(report.budget.level1.hostBudgets.codexListingCapChars.withinBudget, false);
  assert.ok(report.budget.level1.totalChars > 8000);
  assert.ok(report.remediations.some((hint) => hint.includes('8,000-char')));
});

test('CLI supports --help, --json, --root, --collision-threshold, and rejects invalid arguments', async (t) => {
  const root = await createCatalogFixture(t, [
    {
      name: 'first-skill',
      description: 'Validates JSON schemas and contract payloads. Use when checking API schemas; not for UI tests.',
    },
    {
      name: 'second-skill',
      description: 'Validates JSON schemas and contract payloads. Use when checking API schemas; not for database tests.',
    },
  ]);

  const run = (...args) => spawnSync(process.execPath, [cliPath, ...args], { encoding: 'utf8' });

  const help = run('--help');
  assert.equal(help.status, 0);
  assert.match(help.stdout, /Usage: node scripts\/check-catalog-health\.mjs/);
  assert.match(help.stdout, /--collision-threshold/);

  const jsonRun = run('--json', '--root', root, '--collision-threshold', '0.5');
  assert.equal(jsonRun.status, 0, jsonRun.stderr);
  const parsed = JSON.parse(jsonRun.stdout);
  assert.equal(parsed.skillCount, 2);
  assert.equal(parsed.collisions.threshold, 0.5);
  assert.equal(parsed.collisions.flaggedCount, 1);

  const textRun = run('--root', root);
  assert.equal(textRun.status, 0, textRun.stderr);
  assert.match(textRun.stdout, /Catalog Health Report/);
  assert.match(textRun.stdout, /\[FLAG\] first-skill <-> second-skill/);

  const badThreshold = run('--collision-threshold', '1.5');
  assert.equal(badThreshold.status, 1);
  assert.match(badThreshold.stderr, /--collision-threshold/);

  const badFlag = run('--does-not-exist');
  assert.equal(badFlag.status, 1);
  assert.match(badFlag.stderr, /Unknown argument/);
});
