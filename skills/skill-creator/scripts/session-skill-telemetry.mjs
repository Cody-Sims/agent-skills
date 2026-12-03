#!/usr/bin/env node
import { constants } from 'node:fs';
import { lstat, open } from 'node:fs/promises';
import { resolve, parse, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { TextDecoder } from 'node:util';

export const DEFAULT_LIMITS = Object.freeze({
  maxFiles: 16, maxBytes: 64 * 1024 * 1024, maxLineBytes: 256 * 1024,
  maxLines: 250000, maxEvents: 100000, maxIdentities: 20000, maxOutputBytes: 8192,
});
const CEILINGS = {
  maxFiles: 256, maxBytes: 1024 * 1024 * 1024, maxLineBytes: 4 * 1024 * 1024,
  maxLines: 1000000, maxEvents: 1000000, maxIdentities: 100000, maxOutputBytes: 65536,
};
export const DEFAULT_CANONICAL_SKILLS = Object.freeze([
  'agent-tool-interface-design',
  'browser-ui-verification',
  'code-review',
  'codebase-exploration',
  'codebase-quality-audit',
  'copilot-cloud-agent',
  'documentation-maintenance',
  'external-skill-review',
  'git-and-pr-workflow',
  'issue-backlog-authoring',
  'parallel-worktree-delivery',
  'planning-and-task-breakdown',
  'refactoring-and-dead-code-removal',
  'repository-agent-bootstrap',
  'requirements-and-spec-writing',
  'security-review',
  'session-handoff-and-recovery',
  'shadow-architecture',
  'shadow-dream',
  'shadow-drift',
  'shadow-observe',
  'skill-creator',
  'systematic-debugging',
  'test-driven-development',
  'ui-prototype-exploration',
  'verification-before-completion',
  'verification-discipline',
  'visual-html-briefing',
  'wayfinder-planning',
  'web-research-and-verification',
]);

const OTHER_BUCKET = '__other__';
const UNKNOWN_MODEL = 'unknown';
const SKILL_NAME_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MODEL_ID_RE = /^[a-z0-9]+(?:[._-][a-z0-9]+)*(?:\/[a-z0-9]+(?:[._-][a-z0-9]+)*)?$/;
const SECRET_PREFIX_RE = /^(?:sk-|gh[pousr]_|akia|xox|aiza|bearer|eyj)/i;
const NOT_FOUND_RE = /\b(?:skill\s+not\s+found|unknown\s+skill|no\s+such\s+skill|skill\b[^\n]{0,60}\bnot\s+found)\b/i;
const SKILL_TOOL_NAMES = new Set(['skill', 'load_skill', 'use_skill']);
const READ_TOOL_NAMES = new Set([
  'view', 'read', 'read_file', 'view_file', 'open_file', 'cat', 'read_text_file', 'get_file',
]);
const MAX_CATALOG_FILE_BYTES = 2 * 1024 * 1024;
const MAX_ALLOWLIST_SIZE = 500;

const invalid = () => new Error('Invalid telemetry options');
const decoder = new TextDecoder('utf-8', { fatal: true });

function round4(value) {
  return Math.round(value * 10000) / 10000;
}

function sha256(value) {
  return createHash('sha256').update(value).digest('hex');
}

function timestamp(value) {
  if (typeof value !== 'string' || value.length > 29) return null;
  const match = /^(\d{4}-\d\d-\d\d)T(\d\d:\d\d:\d\d)(\.\d{1,3})?(Z|[+-]\d\d:\d\d)$/.exec(value);
  if (!match) return null;
  const zone = match[4];
  if (zone !== 'Z' && (Number(zone.slice(4)) > 59 || zone === '-00:00')) return null;
  const local = `${match[1]}T${match[2]}${(match[3] ?? '.000').padEnd(4, '0')}Z`;
  const localMs = Date.parse(local);
  if (!Number.isFinite(localMs) || new Date(localMs).toISOString() !== local) return null;
  const ms = Date.parse(value);
  return Number.isFinite(ms) ? ms : null;
}

async function openRegularFile(input) {
  const absolute = resolve(input);
  let current = parse(absolute).root;
  for (const part of absolute.slice(current.length).split(sep)) {
    if (!part) continue;
    current = resolve(current, part);
    if ((await lstat(current)).isSymbolicLink()) throw new Error('Unavailable input');
  }
  const handle = await open(absolute, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
  try {
    const stat = await handle.stat({ bigint: true });
    if (!stat.isFile() || stat.size > BigInt(Number.MAX_SAFE_INTEGER)) throw new Error('Unavailable input');
    return { handle, stat };
  } catch (error) {
    await handle.close();
    throw error;
  }
}

function normalizeModel(raw) {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed || trimmed.length > 64) return null;
  if (SECRET_PREFIX_RE.test(trimmed)) return null;
  if (!MODEL_ID_RE.test(trimmed)) return null;
  return trimmed;
}

function normalizeSkillCandidate(raw) {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed || trimmed.length > 128) return null;
  return trimmed;
}

function parseArgumentsObject(raw) {
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) return raw;
  if (typeof raw === 'string' && raw.length > 0 && raw.length <= 16384) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed;
    } catch {
      return null;
    }
  }
  return null;
}

function extractTextSnippet(value) {
  if (typeof value === 'string') return value.slice(0, 512);
  if (value && typeof value === 'object') {
    for (const key of ['message', 'content', 'error', 'detailedContent']) {
      if (typeof value[key] === 'string') return value[key].slice(0, 512);
    }
  }
  return '';
}

function matchAllowlistedResourcePath(rawPath, allowlist) {
  if (typeof rawPath !== 'string' || !rawPath || rawPath.length > 4096 || rawPath.includes('\0')) {
    return null;
  }
  const normalized = rawPath.replace(/\\/g, '/').replace(/^\.\//, '');
  if (/(?:^|\/)\.\.(?:\/|$)/.test(normalized)) return null;

  // Prefer explicit skills/<name>/(references|assets)/<file>, then <name>/(references|assets)/<file>.
  const patterns = [
    /(?:^|\/)skills\/([a-z0-9]+(?:-[a-z0-9]+)*)\/(references|assets)\/[^/]+/i,
    /(?:^|\/)([a-z0-9]+(?:-[a-z0-9]+)*)\/(references|assets)\/[^/]+/i,
  ];
  for (const pattern of patterns) {
    const match = pattern.exec(normalized);
    if (!match) continue;
    const skill = match[1].toLowerCase();
    const kind = match[2].toLowerCase();
    if (allowlist.has(skill)) {
      return { skill, kind };
    }
  }
  return null;
}

async function loadCatalogAllowlist(catalogFile) {
  if (typeof catalogFile !== 'string' || !catalogFile.length || catalogFile.length > 4096 || catalogFile.includes('\0')) {
    throw invalid();
  }
  let opened;
  try {
    opened = await openRegularFile(catalogFile);
  } catch {
    throw invalid();
  }
  const { handle, stat } = opened;
  try {
    if (stat.size > BigInt(MAX_CATALOG_FILE_BYTES)) throw invalid();
    const size = Number(stat.size);
    const buf = Buffer.alloc(size);
    let offset = 0;
    while (offset < size) {
      const { bytesRead } = await handle.read(buf, offset, size - offset, offset);
      if (bytesRead === 0) break;
      offset += bytesRead;
    }
    const parsed = JSON.parse(decoder.decode(buf.subarray(0, offset)));
    let names = [];
    if (Array.isArray(parsed)) {
      names = parsed;
    } else if (parsed && typeof parsed === 'object' && Array.isArray(parsed.skills)) {
      names = parsed.skills.map((item) => (typeof item === 'string' ? item : item?.name));
    } else if (parsed && typeof parsed === 'object' && parsed.skills && typeof parsed.skills === 'object') {
      names = Object.keys(parsed.skills);
    } else {
      throw invalid();
    }
    const set = new Set();
    for (const name of names) {
      if (typeof name !== 'string' || !SKILL_NAME_RE.test(name)) throw invalid();
      set.add(name);
      if (set.size > MAX_ALLOWLIST_SIZE) throw invalid();
    }
    if (set.size === 0) throw invalid();
    return set;
  } catch {
    throw invalid();
  } finally {
    await handle.close().catch(() => {});
  }
}

async function resolveOptions(options) {
  if (!options || typeof options !== 'object') throw invalid();
  const {
    files,
    start,
    end,
    allowlistSkills,
    catalogFile,
    limits: overrides = {},
  } = options;
  const from = timestamp(start);
  const until = timestamp(end);
  if (!Array.isArray(files) || files.length === 0 || from === null || until === null ||
      from >= until || !overrides || typeof overrides !== 'object' || Array.isArray(overrides)) {
    throw invalid();
  }
  const limits = { ...DEFAULT_LIMITS };
  for (const [key, value] of Object.entries(overrides)) {
    if (!Object.hasOwn(CEILINGS, key) || !Number.isSafeInteger(value) || value < 1 ||
        value > CEILINGS[key] || (key === 'maxOutputBytes' && value < 256)) {
      throw invalid();
    }
    limits[key] = value;
  }

  const selected = files.slice(0, limits.maxFiles);
  if (selected.some((file) => typeof file !== 'string' || !file.length ||
      file.length > 4096 || file.includes('\0'))) {
    throw invalid();
  }

  let allowlist = new Set();
  let allowlistSource = 'default';

  if (catalogFile !== undefined) {
    const catalogSet = await loadCatalogAllowlist(catalogFile);
    for (const name of catalogSet) allowlist.add(name);
    allowlistSource = 'catalog-file';
  }
  if (allowlistSkills !== undefined) {
    if (!Array.isArray(allowlistSkills) || allowlistSkills.length === 0 || allowlistSkills.length > MAX_ALLOWLIST_SIZE) {
      throw invalid();
    }
    for (const name of allowlistSkills) {
      if (typeof name !== 'string' || !SKILL_NAME_RE.test(name)) throw invalid();
      allowlist.add(name);
    }
    allowlistSource = catalogFile !== undefined ? 'catalog-and-explicit' : 'explicit';
  }
  if (allowlist.size === 0) {
    allowlist = new Set(DEFAULT_CANONICAL_SKILLS);
  }

  return { files, selected, from, until, limits, allowlist, allowlistSource };
}

function sortRecord(record) {
  const sorted = {};
  for (const key of Object.keys(record).sort()) {
    sorted[key] = record[key];
  }
  return sorted;
}

function createModelBucket() {
  return {
    totalSkillLoads: 0,
    failedSkillLoads: 0,
    skillNotFound: 0,
    duplicateSkillLoads: 0,
    duplicateLoadRatio: 0,
    referenceReadsPerSkillLoad: 0,
    loadsBySkill: {},
    duplicatesBySkill: {},
    resourceReads: {
      total: 0,
      references: 0,
      assets: 0,
      bySkill: {},
    },
  };
}

/**
 * Audit caller-authorized JSONL files for privacy-preserving per-model skill
 * and reference/asset utilization counts. Never emits raw prompts, paths,
 * arguments, commands, stdout, session IDs, or non-allowlisted skill names.
 */
export async function auditSkillTelemetry(options) {
  const { files, selected, from, until, limits, allowlist, allowlistSource } = await resolveOptions(options);

  const report = {
    schemaVersion: 1,
    interval: { start: new Date(from).toISOString(), end: new Date(until).toISOString(), convention: '[start,end)' },
    limits,
    allowlist: { source: allowlistSource, count: allowlist.size },
    coverage: {
      suppliedFilesOnly: true, scanComplete: true, filesAttempted: 0, filesRead: 0,
      bytesRead: 0, lines: 0, events: 0, outsideWindow: 0, fileScopedIdentities: 0,
    },
    conditions: {
      parseErrors: 0, invalidTimestamps: 0, invalidEvents: 0, unavailableFiles: 0,
      readErrors: 0, unterminatedLines: 0, changedFiles: 0, conflictingEvents: 0, limitHits: [],
    },
    calls: {
      skillCallsCompleted: 0, skillCallsPending: 0, resourceReadsCompleted: 0, duplicateEvents: 0,
    },
    totals: {
      totalSkillLoads: 0,
      failedSkillLoads: 0,
      skillNotFound: 0,
      duplicateSkillLoads: 0,
      resourceReads: { total: 0, references: 0, assets: 0 },
    },
    byModel: {},
  };

  const { coverage, conditions } = report;
  const hit = (name) => {
    if (!conditions.limitHits.includes(name)) conditions.limitHits.push(name);
    coverage.scanComplete = false;
  };
  if (files.length > limits.maxFiles) hit('maxFiles');

  const calls = new Map();
  const sessionModels = new Map();
  let sequenceOrder = 0;
  let stop = false;

  const validId = (value) => typeof value === 'string' && value.length > 0 && value.length <= 1024;

  function record(lineBuf, fileContext) {
    let event;
    try {
      event = JSON.parse(decoder.decode(lineBuf));
    } catch {
      conditions.parseErrors += 1;
      return;
    }
    if (coverage.events === limits.maxEvents) { hit('maxEvents'); stop = true; return; }
    coverage.events += 1;

    const time = timestamp(event?.timestamp);
    if (time === null) { conditions.invalidTimestamps += 1; return; }

    const data = (event?.data && typeof event.data === 'object') ? event.data : {};
    const owner = data.ownerNativeSessionId ?? data.sessionId ?? event?.sessionId;
    if (owner !== undefined && owner !== null && !validId(owner)) {
      conditions.invalidEvents += 1;
      return;
    }
    const fileScoped = !validId(owner);
    const sessionKey = sha256(JSON.stringify(fileScoped ? ['file', fileContext] : ['owner', owner]));

    const eventModel = normalizeModel(
      data.newModel ?? data.selectedModel ?? data.usageModel ?? data.modelId ?? data.model ?? event?.model,
    );
    if (eventModel !== null && time < until) {
      if (sessionModels.has(sessionKey) || sessionModels.size < limits.maxIdentities) {
        sessionModels.set(sessionKey, eventModel);
      }
    }

    if (time < from || time >= until) {
      coverage.outsideWindow += 1;
      return;
    }

    const type = event?.type;
    const isStart = type === 'tool.execution_start';
    const isComplete = type === 'tool.execution_complete';
    const isStandaloneSkill = type === 'skill.invoked' || type === 'skill.loaded';
    if (!isStart && !isComplete && !isStandaloneSkill) return;

    const activeModel = eventModel ?? sessionModels.get(sessionKey) ?? UNKNOWN_MODEL;

    if (isStandaloneSkill) {
      const candidate = normalizeSkillCandidate(data.skill ?? data.name ?? event?.skill);
      if (!candidate) { conditions.invalidEvents += 1; return; }
      const syntheticId = validId(data.toolCallId) ? data.toolCallId : `standalone:${sequenceOrder}`;
      const callKey = sha256(JSON.stringify([sessionKey, null, syntheticId]));
      if (!calls.has(callKey)) {
        if (calls.size === limits.maxIdentities) { hit('maxIdentities'); stop = true; return; }
        const skillBucket = allowlist.has(candidate) ? candidate : OTHER_BUCKET;
        const errText = extractTextSnippet(data.error);
        const resText = extractTextSnippet(data.result);
        const notFound = NOT_FOUND_RE.test(errText) || NOT_FOUND_RE.test(resText);
        const failed = data.success === false || (data.error !== undefined && data.error !== null && data.error !== '') || notFound;
        calls.set(callKey, {
          order: sequenceOrder++,
          sessionKey,
          category: 'skill',
          model: activeModel,
          skillBucket,
          rawSkillHash: sha256(candidate),
          complete: { time, failed, notFound },
        });
        if (fileScoped) coverage.fileScopedIdentities += 1;
      } else {
        report.calls.duplicateEvents += 1;
      }
      return;
    }

    const id = data.toolCallId;
    const parent = data.parentToolCallId;
    if (!validId(id) || (parent !== undefined && parent !== null && !validId(parent))) {
      conditions.invalidEvents += 1;
      return;
    }

    const toolName = typeof data.toolName === 'string' ? data.toolName.trim().toLowerCase() : null;
    const args = parseArgumentsObject(data.arguments);
    const isSkillTool = toolName !== null && SKILL_TOOL_NAMES.has(toolName);
    const isReadTool = toolName !== null && READ_TOOL_NAMES.has(toolName);

    const callKey = sha256(JSON.stringify([
      fileScoped ? ['file', fileContext] : ['owner', owner],
      parent ?? null,
      id,
    ]));

    let call = calls.get(callKey);
    if (!call) {
      if (!isSkillTool && !isReadTool) return;
      let category = null;
      let skillBucket = null;
      let rawSkillHash = null;
      let resource = null;

      if (isSkillTool) {
        category = 'skill';
        const candidate = normalizeSkillCandidate(args?.skill ?? args?.name ?? args?.skillName ?? data.skill);
        if (candidate) {
          skillBucket = allowlist.has(candidate) ? candidate : OTHER_BUCKET;
          rawSkillHash = sha256(candidate);
        } else {
          skillBucket = OTHER_BUCKET;
        }
      } else if (isReadTool) {
        const candidatePath = args?.path ?? args?.file_path ?? args?.filePath ?? args?.target ?? data.path;
        resource = matchAllowlistedResourcePath(candidatePath, allowlist);
        if (!resource) return;
        category = 'resource';
      }

      if (calls.size === limits.maxIdentities) { hit('maxIdentities'); stop = true; return; }
      call = {
        order: sequenceOrder++,
        sessionKey,
        category,
        model: activeModel,
        skillBucket,
        rawSkillHash,
        resource,
      };
      calls.set(callKey, call);
      if (fileScoped) coverage.fileScopedIdentities += 1;
    } else {
      if (call.model === UNKNOWN_MODEL && activeModel !== UNKNOWN_MODEL) {
        call.model = activeModel;
      }
      if (call.category === 'skill' && call.rawSkillHash === null) {
        const candidate = normalizeSkillCandidate(args?.skill ?? args?.name ?? args?.skillName ?? data.skill);
        if (candidate) {
          call.skillBucket = allowlist.has(candidate) ? candidate : OTHER_BUCKET;
          call.rawSkillHash = sha256(candidate);
        }
      }
    }

    const kind = isStart ? 'start' : 'complete';
    let normalized;
    if (isStart) {
      normalized = { time };
    } else {
      const errText = extractTextSnippet(data.error);
      const resText = extractTextSnippet(data.result);
      const notFound = NOT_FOUND_RE.test(errText) || NOT_FOUND_RE.test(resText);
      const failed = data.success === false
        || (data.error !== undefined && data.error !== null && data.error !== '')
        || data.result?.isError === true
        || notFound;
      normalized = { time, failed, notFound };
    }

    if (call[kind]) {
      if (JSON.stringify(call[kind]) === JSON.stringify(normalized)) {
        report.calls.duplicateEvents += 1;
      } else if (!call.conflict) {
        call.conflict = true;
        conditions.conflictingEvents += 1;
      }
    } else {
      call[kind] = normalized;
    }
  }

  const lineBuf = Buffer.alloc(limits.maxLineBytes);
  const chunk = Buffer.alloc(Math.min(16384, limits.maxBytes));
  for (const file of selected) {
    if (stop) break;
    coverage.filesAttempted += 1;
    let opened;
    try {
      opened = await openRegularFile(file);
    } catch {
      conditions.unavailableFiles += 1;
      continue;
    }
    const { handle, stat } = opened;
    let position = 0;
    let length = 0;
    let oversized = false;
    let changed = false;
    const size = Number(stat.size);
    try {
      while (position < size && !stop) {
        if (coverage.bytesRead === limits.maxBytes) { hit('maxBytes'); stop = true; break; }
        const amount = Math.min(chunk.length, size - position, limits.maxBytes - coverage.bytesRead);
        const { bytesRead } = await handle.read(chunk, 0, amount, position);
        if (bytesRead === 0) { changed = true; break; }
        position += bytesRead;
        coverage.bytesRead += bytesRead;
        for (let index = 0; index < bytesRead && !stop; index += 1) {
          const byte = chunk[index];
          if (coverage.lines === limits.maxLines) { hit('maxLines'); stop = true; break; }
          if (byte === 10) {
            coverage.lines += 1;
            if (!oversized) record(lineBuf.subarray(0, length), `${stat.dev}:${stat.ino}`);
            length = 0;
            oversized = false;
          } else if (!oversized) {
            if (length === limits.maxLineBytes) { hit('maxLineBytes'); oversized = true; }
            else lineBuf[length++] = byte;
          }
        }
      }
      if (!stop && (length || oversized)) conditions.unterminatedLines += 1;
      const after = await handle.stat({ bigint: true });
      if (after.size !== stat.size || after.mtimeNs !== stat.mtimeNs) changed = true;
      if (!stop && position === size) coverage.filesRead += 1;
    } catch {
      conditions.readErrors += 1;
    } finally {
      if (changed) conditions.changedFiles += 1;
      try { await handle.close(); }
      catch { conditions.readErrors += 1; }
    }
  }

  const orderedCalls = [...calls.values()].sort((a, b) => {
    const timeA = a.complete?.time ?? a.start?.time ?? 0;
    const timeB = b.complete?.time ?? b.start?.time ?? 0;
    if (timeA !== timeB) return timeA - timeB;
    return a.order - b.order;
  });

  const seenSessionSkill = new Set();
  const byModel = {};
  const ensureModel = (model) => {
    if (!Object.hasOwn(byModel, model)) byModel[model] = createModelBucket();
    return byModel[model];
  };

  for (const call of orderedCalls) {
    if (call.category === 'skill') {
      if (!call.complete) {
        report.calls.skillCallsPending += 1;
        continue;
      }
      report.calls.skillCallsCompleted += 1;
      const bucket = ensureModel(call.model ?? UNKNOWN_MODEL);
      if (call.conflict || call.complete.failed) {
        bucket.failedSkillLoads += 1;
        report.totals.failedSkillLoads += 1;
        if (!call.conflict && call.complete.notFound) {
          bucket.skillNotFound += 1;
          report.totals.skillNotFound += 1;
        }
        continue;
      }

      bucket.totalSkillLoads += 1;
      report.totals.totalSkillLoads += 1;
      const skillKey = call.skillBucket ?? OTHER_BUCKET;
      bucket.loadsBySkill[skillKey] = (bucket.loadsBySkill[skillKey] ?? 0) + 1;

      const dedupKey = sha256(JSON.stringify([call.sessionKey, call.rawSkillHash ?? skillKey]));
      if (seenSessionSkill.has(dedupKey)) {
        bucket.duplicateSkillLoads += 1;
        report.totals.duplicateSkillLoads += 1;
        bucket.duplicatesBySkill[skillKey] = (bucket.duplicatesBySkill[skillKey] ?? 0) + 1;
      } else {
        seenSessionSkill.add(dedupKey);
      }
    } else if (call.category === 'resource' && call.resource) {
      if (!call.complete || call.conflict || call.complete.failed) continue;
      report.calls.resourceReadsCompleted += 1;
      const bucket = ensureModel(call.model ?? UNKNOWN_MODEL);
      const { skill, kind } = call.resource;
      bucket.resourceReads.total += 1;
      bucket.resourceReads[kind] += 1;
      report.totals.resourceReads.total += 1;
      report.totals.resourceReads[kind] += 1;
      if (!Object.hasOwn(bucket.resourceReads.bySkill, skill)) {
        bucket.resourceReads.bySkill[skill] = { references: 0, assets: 0 };
      }
      bucket.resourceReads.bySkill[skill][kind] += 1;
    }
  }

  for (const model of Object.keys(byModel).sort()) {
    const bucket = byModel[model];
    bucket.duplicateLoadRatio = bucket.totalSkillLoads > 0
      ? round4(bucket.duplicateSkillLoads / bucket.totalSkillLoads)
      : 0;
    bucket.referenceReadsPerSkillLoad = bucket.totalSkillLoads > 0
      ? round4(bucket.resourceReads.references / bucket.totalSkillLoads)
      : 0;
    bucket.loadsBySkill = sortRecord(bucket.loadsBySkill);
    bucket.duplicatesBySkill = sortRecord(bucket.duplicatesBySkill);
    bucket.resourceReads.bySkill = sortRecord(bucket.resourceReads.bySkill);
    report.byModel[model] = bucket;
  }

  if (Object.entries(conditions).some(([key, value]) => key !== 'limitHits' && value > 0)) {
    coverage.scanComplete = false;
  }

  if (Buffer.byteLength(`${JSON.stringify(report)}\n`) > limits.maxOutputBytes) {
    return {
      schemaVersion: 1,
      coverage: { scanComplete: false, suppliedFilesOnly: true },
      conditions: { limitHits: ['maxOutputBytes'] },
      detailsOmitted: true,
    };
  }
  return report;
}

const HELP = 'Usage: node session-skill-telemetry.mjs --start OFFSET_TIMESTAMP --end OFFSET_TIMESTAMP --input FILE [--input FILE ...] [--allowlist-skills CSV] [--catalog-file FILE] [--max-files N --max-bytes N --max-line-bytes N --max-lines N --max-events N --max-identities N --max-output-bytes N]\n';

async function cli(args) {
  if (args.length === 1 && (args[0] === '--help' || args[0] === '-h')) {
    process.stdout.write(HELP);
    return;
  }
  try {
    const options = { files: [], limits: {} };
    const limitFlags = Object.fromEntries(Object.keys(DEFAULT_LIMITS).map((key) => [
      `--${key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`,
      key,
    ]));
    const seen = new Set();
    for (let index = 0; index < args.length; index += 2) {
      const flag = args[index];
      const value = args[index + 1];
      if (!value || (seen.has(flag) && flag !== '--input')) throw invalid();
      seen.add(flag);
      if (flag === '--input') options.files.push(value);
      else if (flag === '--start' || flag === '--end') options[flag.slice(2)] = value;
      else if (flag === '--allowlist-skills') {
        options.allowlistSkills = value.split(',').map((item) => item.trim()).filter(Boolean);
      } else if (flag === '--catalog-file') {
        options.catalogFile = value;
      } else if (Object.hasOwn(limitFlags, flag) && /^\d+$/.test(value)) {
        options.limits[limitFlags[flag]] = Number(value);
      } else {
        throw invalid();
      }
    }
    const report = await auditSkillTelemetry(options);
    process.stdout.write(`${JSON.stringify(report)}\n`);
    if (!report.coverage.scanComplete) process.exitCode = 2;
  } catch {
    process.stderr.write('Telemetry audit failed: invalid options or internal read failure. Use --help.\n');
    process.exitCode = 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await cli(process.argv.slice(2));
}
