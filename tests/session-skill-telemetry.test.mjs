import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, rm, symlink, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

import {
  DEFAULT_CANONICAL_SKILLS,
  auditSkillTelemetry,
} from '../skills/skill-creator/scripts/session-skill-telemetry.mjs';

const modulePath = resolve('skills/skill-creator/scripts/session-skill-telemetry.mjs');
const start = '2026-11-10T00:00:00Z';
const end = '2026-11-11T00:00:00Z';
let sequence = 0;

async function fixture(t, contents) {
  const directory = resolve(`tests/fixtures/session-skill-telemetry/run-${process.pid}-${sequence++}`);
  await mkdir(directory, { recursive: true });
  t.after(() => rm(directory, { recursive: true, force: true }));
  const files = [];
  for (const [index, content] of contents.entries()) {
    const file = `${directory}/${index}.jsonl`;
    await writeFile(file, Array.isArray(content) ? `${content.map(JSON.stringify).join('\n')}\n` : content, 'utf8');
    files.push(file);
  }
  return { directory, files };
}

test('counts per-model skill loads, duplicates, failures, Skill not found, and allowlisted resource reads', async (t) => {
  const { files } = await fixture(t, [[
    // Session starts before window with claude-sonnet-4.6 so in-window calls inherit model.
    {
      type: 'session.start',
      timestamp: '2026-11-09T23:55:00Z',
      data: { ownerNativeSessionId: 'sess-alpha', selectedModel: 'claude-sonnet-4.6' },
    },
    // Paired skill load of allowlisted skill
    {
      type: 'tool.execution_start',
      timestamp: '2026-11-10T01:00:00Z',
      data: { ownerNativeSessionId: 'sess-alpha', toolCallId: 'c1', toolName: 'skill', arguments: { skill: 'code-review' } },
    },
    {
      type: 'tool.execution_complete',
      timestamp: '2026-11-10T01:00:01Z',
      data: { ownerNativeSessionId: 'sess-alpha', toolCallId: 'c1', success: true },
    },
    // Duplicate reload of same allowlisted skill in same session
    {
      type: 'tool.execution_complete',
      timestamp: '2026-11-10T01:05:00Z',
      data: { ownerNativeSessionId: 'sess-alpha', toolCallId: 'c2', toolName: 'skill', arguments: { skill: 'code-review' }, success: true },
    },
    // Unlisted skill bucketed as __other__ (two distinct unlisted skills should not count as duplicates of each other)
    {
      type: 'tool.execution_complete',
      timestamp: '2026-11-10T01:06:00Z',
      data: { ownerNativeSessionId: 'sess-alpha', toolCallId: 'c3', toolName: 'skill', arguments: { skill: 'internal-secret-skill-a' }, success: true },
    },
    {
      type: 'tool.execution_complete',
      timestamp: '2026-11-10T01:07:00Z',
      data: { ownerNativeSessionId: 'sess-alpha', toolCallId: 'c4', toolName: 'skill', arguments: { skill: 'internal-secret-skill-b' }, success: true },
    },
    // Same unlisted skill reloaded -> counts as duplicate in __other__ without leaking name
    {
      type: 'tool.execution_complete',
      timestamp: '2026-11-10T01:08:00Z',
      data: { ownerNativeSessionId: 'sess-alpha', toolCallId: 'c5', toolName: 'skill', arguments: { skill: 'internal-secret-skill-a' }, success: true },
    },
    // Allowlisted reference & asset reads
    {
      type: 'tool.execution_complete',
      timestamp: '2026-11-10T01:09:00Z',
      data: {
        ownerNativeSessionId: 'sess-alpha',
        toolCallId: 'c6',
        toolName: 'view',
        arguments: { path: '/Users/alice/private-repo/skills/skill-creator/references/session-audit.md' },
        success: true,
      },
    },
    {
      type: 'tool.execution_complete',
      timestamp: '2026-11-10T01:10:00Z',
      data: {
        ownerNativeSessionId: 'sess-alpha',
        toolCallId: 'c7',
        toolName: 'read_file',
        arguments: { file_path: 'skill-creator/assets/SKILL.template.md' },
        success: true,
      },
    },
    // Non-allowlisted skill reference read -> ignored completely
    {
      type: 'tool.execution_complete',
      timestamp: '2026-11-10T01:11:00Z',
      data: {
        ownerNativeSessionId: 'sess-alpha',
        toolCallId: 'c8',
        toolName: 'view',
        arguments: { path: 'skills/internal-secret-skill-a/references/runbook.md' },
        success: true,
      },
    },
    // Second model with Skill not found + general failure + valid load
    {
      type: 'tool.execution_complete',
      timestamp: '2026-11-10T02:00:00Z',
      data: {
        ownerNativeSessionId: 'sess-beta',
        model: 'gpt-5.4',
        toolCallId: 'b1',
        toolName: 'skill',
        arguments: { skill: 'nonexistent-private-tool' },
        success: false,
        error: 'Skill not found: nonexistent-private-tool',
      },
    },
    {
      type: 'tool.execution_complete',
      timestamp: '2026-11-10T02:01:00Z',
      data: {
        ownerNativeSessionId: 'sess-beta',
        model: 'gpt-5.4',
        toolCallId: 'b2',
        toolName: 'skill',
        arguments: { skill: 'skill-creator' },
        success: false,
        error: 'Permission denied reading file',
      },
    },
    {
      type: 'tool.execution_complete',
      timestamp: '2026-11-10T02:02:00Z',
      data: {
        ownerNativeSessionId: 'sess-beta',
        model: 'gpt-5.4',
        toolCallId: 'b3',
        toolName: 'skill',
        arguments: { skill: 'skill-creator' },
        success: true,
      },
    },
  ]]);

  const report = await auditSkillTelemetry({
    files,
    start,
    end,
    allowlistSkills: ['code-review', 'skill-creator'],
  });

  assert.equal(report.coverage.scanComplete, true);
  assert.equal(report.allowlist.source, 'explicit');
  assert.equal(report.allowlist.count, 2);

  assert.equal(report.totals.totalSkillLoads, 6);
  assert.equal(report.totals.failedSkillLoads, 2);
  assert.equal(report.totals.skillNotFound, 1);
  assert.equal(report.totals.duplicateSkillLoads, 2);
  assert.deepEqual(report.totals.resourceReads, { total: 2, references: 1, assets: 1 });

  const sonnet = report.byModel['claude-sonnet-4.6'];
  assert.equal(sonnet.totalSkillLoads, 5);
  assert.equal(sonnet.duplicateSkillLoads, 2);
  assert.deepEqual(sonnet.loadsBySkill, { __other__: 3, 'code-review': 2 });
  assert.deepEqual(sonnet.duplicatesBySkill, { __other__: 1, 'code-review': 1 });
  assert.deepEqual(sonnet.resourceReads, {
    total: 2,
    references: 1,
    assets: 1,
    bySkill: { 'skill-creator': { references: 1, assets: 1 } },
  });

  const gpt = report.byModel['gpt-5.4'];
  assert.equal(gpt.totalSkillLoads, 1);
  assert.equal(gpt.failedSkillLoads, 2);
  assert.equal(gpt.skillNotFound, 1);
  assert.equal(gpt.duplicateSkillLoads, 0);
  assert.deepEqual(gpt.loadsBySkill, { 'skill-creator': 1 });
});

test('privacy redaction negative test: secrets, prompts, raw paths, session IDs, and unlisted skills never appear in output', async (t) => {
  const secretToken = 'ghp_1234567890abcdefghijklmnopqrstuvwxyz';
  const apiKey = 'sk-proj-supersecretapikey987654321';
  const secretPrompt = 'PRIVATE_CUSTOMER_PROMPT_DO_NOT_LEAK_42';
  const privatePath = '/Users/secretuser/corp-monorepo/skills/code-review/references/secret-checklist.md';
  const unlistedSkill = 'corp-internal-payroll-deployer';
  const privateSessionId = 'session-uuid-private-9999';
  const privateStdout = 'DATABASE_URL=postgres://admin:superpass@prod.internal/db';

  const { files } = await fixture(t, [[
    {
      type: 'user.message',
      timestamp: '2026-11-10T03:00:00Z',
      data: { ownerNativeSessionId: privateSessionId, content: `${secretPrompt} ${secretToken}` },
    },
    {
      type: 'tool.execution_complete',
      timestamp: '2026-11-10T03:01:00Z',
      data: {
        ownerNativeSessionId: privateSessionId,
        // Adversarial secret injected in model field must be normalized to "unknown"
        model: apiKey,
        toolCallId: 'secret-call-1',
        toolName: 'skill',
        arguments: { skill: unlistedSkill, prompt: secretPrompt, command: `curl -H ${secretToken}` },
        success: true,
        result: { stdout: privateStdout },
      },
    },
    {
      type: 'tool.execution_complete',
      timestamp: '2026-11-10T03:02:00Z',
      data: {
        ownerNativeSessionId: privateSessionId,
        model: 'claude-opus-4.6',
        toolCallId: 'secret-call-2',
        toolName: 'skill',
        arguments: { skill: 'missing-corp-secret-skill' },
        success: false,
        error: `Skill not found: missing-corp-secret-skill (${secretToken})`,
      },
    },
    {
      type: 'tool.execution_complete',
      timestamp: '2026-11-10T03:03:00Z',
      data: {
        ownerNativeSessionId: privateSessionId,
        model: 'claude-opus-4.6',
        toolCallId: 'secret-call-3',
        toolName: 'view',
        arguments: { path: privatePath },
        success: true,
        result: { content: privateStdout },
      },
    },
  ]]);

  const report = await auditSkillTelemetry({
    files,
    start,
    end,
    allowlistSkills: ['code-review'],
  });

  const serialized = JSON.stringify(report);
  const forbiddenStrings = [
    secretToken,
    apiKey,
    secretPrompt,
    privatePath,
    'secretuser',
    'corp-monorepo',
    'secret-checklist.md',
    unlistedSkill,
    'missing-corp-secret-skill',
    privateSessionId,
    privateStdout,
    'superpass',
    'secret-call-1',
    files[0],
  ];
  for (const forbidden of forbiddenStrings) {
    assert.ok(!serialized.includes(forbidden), `output leaked forbidden value: ${forbidden}`);
  }

  assert.equal(report.byModel.unknown.loadsBySkill.__other__, 1);
  assert.equal(report.byModel['claude-opus-4.6'].skillNotFound, 1);
  assert.deepEqual(report.byModel['claude-opus-4.6'].resourceReads.bySkill, {
    'code-review': { references: 1, assets: 0 },
  });
});

test('deduplicates parent/fork copies and supports catalog-file and default canonical allowlists', async (t) => {
  const sharedEvent = {
    type: 'tool.execution_complete',
    timestamp: '2026-11-10T04:00:00Z',
    data: {
      ownerNativeSessionId: 'owner-1',
      parentToolCallId: 'parent-1',
      model: 'gpt-5.3-codex',
      toolCallId: 'call-1',
      toolName: 'skill',
      arguments: { skill: 'verification-before-completion' },
      success: true,
    },
  };
  const { directory, files } = await fixture(t, [[sharedEvent], [sharedEvent]]);

  // Default canonical allowlist includes verification-before-completion
  const defaultReport = await auditSkillTelemetry({ files, start, end });
  assert.equal(defaultReport.allowlist.source, 'default');
  assert.equal(defaultReport.allowlist.count, DEFAULT_CANONICAL_SKILLS.length);
  assert.equal(defaultReport.calls.duplicateEvents, 1);
  assert.equal(defaultReport.totals.totalSkillLoads, 1);
  assert.equal(defaultReport.totals.duplicateSkillLoads, 0);
  assert.deepEqual(defaultReport.byModel['gpt-5.3-codex'].loadsBySkill, {
    'verification-before-completion': 1,
  });

  // Catalog file allowlist (discovery.json map shape)
  const catalogPath = resolve(directory, 'catalog.json');
  await writeFile(catalogPath, JSON.stringify({
    schemaVersion: 1,
    skills: { 'verification-before-completion': { category: 'quality' } },
  }), 'utf8');
  const catalogReport = await auditSkillTelemetry({ files, start, end, catalogFile: catalogPath });
  assert.equal(catalogReport.allowlist.source, 'catalog-file');
  assert.equal(catalogReport.allowlist.count, 1);
  assert.ok(!JSON.stringify(catalogReport).includes(catalogPath));
});

test('enforces symlink rejection, bounded limits, malformed records, live tails, and CLI exit codes 0/1/2', async (t) => {
  const { files } = await fixture(t, [
    `not-json\n${JSON.stringify({
      type: 'tool.execution_complete',
      timestamp: '2026-11-10T05:00:00Z',
      data: { ownerNativeSessionId: 's1', model: 'gpt-5.4', toolCallId: 't1', toolName: 'skill', arguments: { skill: 'code-review' }, success: true },
    })}\n${JSON.stringify({
      type: 'tool.execution_complete',
      timestamp: '2026-11-10T05:01:00Z',
      data: { ownerNativeSessionId: 's1', model: 'gpt-5.4', toolCallId: 't2', toolName: 'skill', arguments: { skill: 'skill-creator' }, success: true },
    })}\n{"live_tail": true}`,
    `${JSON.stringify({
      type: 'tool.execution_complete',
      timestamp: '2026-11-10T05:02:00Z',
      data: { ownerNativeSessionId: 's2', model: 'gpt-5.4', toolCallId: 't3', toolName: 'skill', arguments: { skill: 'code-review' }, success: true },
    })}\n`,
  ]);

  const linkPath = `${files[0]}.link`;
  await symlink(files[0], linkPath);
  const symReport = await auditSkillTelemetry({ files: [linkPath], start, end });
  assert.equal(symReport.conditions.unavailableFiles, 1);
  assert.equal(symReport.coverage.scanComplete, false);

  // Symlinked catalogFile must also be rejected
  await assert.rejects(() => auditSkillTelemetry({ files, start, end, catalogFile: linkPath }), /Invalid telemetry options/);

  // Budget caps (including maxFiles, maxIdentities, and maxOutputBytes)
  for (const limits of [
    { maxFiles: 1 },
    { maxBytes: 16 },
    { maxLines: 1 },
    { maxEvents: 1 },
    { maxLineBytes: 32 },
    { maxIdentities: 1 },
    { maxOutputBytes: 256 },
  ]) {
    const capped = await auditSkillTelemetry({ files, start, end, limits });
    assert.equal(capped.coverage.scanComplete, false, JSON.stringify(limits));
    assert.ok(capped.conditions.limitHits.length > 0, JSON.stringify(limits));
    if (limits.maxOutputBytes) {
      assert.ok(Buffer.byteLength(`${JSON.stringify(capped)}\n`) <= 256);
      assert.equal(capped.detailsOmitted, true);
    }
  }

  // CLI checks: exit 0, exit 2 (incomplete), exit 1 (invalid without path leak), --help
  const run = (...args) => spawnSync(process.execPath, [modulePath, ...args], { encoding: 'utf8' });

  const help = run('--help');
  assert.equal(help.status, 0);
  assert.match(help.stdout, /Usage: node session-skill-telemetry\.mjs/);

  const clean = await fixture(t, [[{
    type: 'tool.execution_complete',
    timestamp: '2026-11-10T05:00:00Z',
    data: { ownerNativeSessionId: 's1', model: 'gpt-5.4', toolCallId: 't1', toolName: 'skill', arguments: { skill: 'code-review' }, success: true },
  }]]);
  const okRun = run('--start', start, '--end', end, '--input', clean.files[0], '--allowlist-skills', 'code-review');
  assert.equal(okRun.status, 0, okRun.stderr);
  assert.equal(JSON.parse(okRun.stdout).totals.totalSkillLoads, 1);

  const incompleteRun = run('--start', start, '--end', end, '--input', files[0]);
  assert.equal(incompleteRun.status, 2);
  const incompleteJson = JSON.parse(incompleteRun.stdout);
  assert.equal(incompleteJson.conditions.parseErrors, 1);
  assert.equal(incompleteJson.conditions.unterminatedLines, 1);

  const invalidRun = run('--input', clean.files[0]);
  assert.equal(invalidRun.status, 1);
  assert.ok(!invalidRun.stderr.includes(clean.files[0]));
});
