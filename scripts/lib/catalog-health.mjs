// Static catalog health diagnostics for Agent Skills:
// - N6: Lexical description collision audit (token/bigram Jaccard + shared trigger overlap)
// - N7: Context-budget, negative-boundary, and progressive-disclosure audit
//
// Zero external dependencies. Read-only and report-only.

import { existsSync, lstatSync, readFileSync, statSync } from 'node:fs';
import { relative, resolve, sep } from 'node:path';

import { parseFrontmatter } from './frontmatter.mjs';
import { assertNoSymlinks, walkFiles } from './paths.mjs';
import { discoverSkills, estimateTokens, extractLinkTargets } from './skills.mjs';

export const DEFAULT_COLLISION_THRESHOLD = 0.35;

export const REFERENCE_HOST_BUDGETS = Object.freeze({
  codexListingCapChars: 8000,
  context128kOnePercentTokens: 1280,
  context200kOnePercentTokens: 2000,
  level1TargetMinTokens: 50,
  level1TargetMaxTokens: 100,
  bodyWarnLines: 400,
  bodyMaxLines: 500,
  bodyWarnTokens: 4000,
  bodyMaxTokens: 5000,
  referenceTocMinLines: 100,
});

const STOPWORDS = new Set([
  'a', 'about', 'across', 'after', 'all', 'also', 'an', 'and', 'any', 'are',
  'as', 'at', 'avoid', 'based', 'be', 'before', 'between', 'by', 'can', 'do',
  'does', 'during', 'each', 'for', 'from', 'in', 'instead', 'into', 'is', 'it',
  'its', 'more', 'most', 'no', 'not', 'of', 'on', 'only', 'or', 'other', 'over',
  'rather', 'such', 'than', 'that', 'the', 'this', 'through', 'to', 'under',
  'unlike', 'use', 'using', 'when', 'will', 'with', 'without',
]);

const NEGATIVE_BOUNDARY_RE = /\b(?:not\s+for|not\s+a|unlike|avoid|instead\s+of|rather\s+than|do\s+not\s+use|don't\s+use)\b/gi;
const NEGATIVE_CLAUSE_SPLIT_RE = /(?:;\s*|\.\s+)(?:not\s+for|not\s+a|unlike|instead\s+of|rather\s+than|avoid\s+using|do\s+not\s+use)\b/i;
const TRIGGER_INTRO_RE = /\b(?:use\s+(?:when|for|to|before|after|during)|applies\s+(?:when|to)|runs\s+when|invoked?\s+when|activate\s+when)\b/i;
const TOC_HEADING_RE = /^##\s+(?:contents|table of contents)\b/im;

function round4(value) {
  return Math.round(value * 10000) / 10000;
}

function round2(value) {
  return Math.round(value * 100) / 100;
}

function jaccard(setA, setB) {
  if (setA.size === 0 && setB.size === 0) return 0;
  let intersection = 0;
  for (const item of setA) {
    if (setB.has(item)) intersection += 1;
  }
  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

function sortedIntersection(setA, setB) {
  const shared = [];
  for (const item of setA) {
    if (setB.has(item)) shared.push(item);
  }
  return shared.sort();
}

function tokenizeClause(text) {
  const raw = text.toLowerCase().match(/[a-z0-9]+/g) ?? [];
  return raw.filter((token) => token.length >= 2 && !STOPWORDS.has(token));
}

function extractBigramsFromTokens(tokens) {
  const bigrams = new Set();
  for (let i = 0; i < tokens.length - 1; i += 1) {
    bigrams.add(`${tokens[i]} ${tokens[i + 1]}`);
  }
  return bigrams;
}

function positiveDescriptionPart(description) {
  const match = NEGATIVE_CLAUSE_SPLIT_RE.exec(description);
  if (!match) return description;
  return description.slice(0, match.index).trim();
}

export function hasExplicitNegativeBoundary(description) {
  if (typeof description !== 'string' || description.length === 0) {
    return { hasNegativeBoundary: false, matches: [] };
  }
  const matches = new Set();
  for (const match of description.matchAll(NEGATIVE_BOUNDARY_RE)) {
    matches.add(match[0].toLowerCase().replace(/\s+/g, ' '));
  }
  const list = [...matches].sort();
  return { hasNegativeBoundary: list.length > 0, matches: list };
}

function extractDescriptionFeatures(description) {
  const positive = positiveDescriptionPart(description);
  const clauses = positive.split(/[.;:!?]+/).map((part) => part.trim()).filter(Boolean);
  const tokens = new Set();
  const bigrams = new Set();
  for (const clause of clauses) {
    const clauseTokens = tokenizeClause(clause);
    for (const token of clauseTokens) tokens.add(token);
    for (const bigram of extractBigramsFromTokens(clauseTokens)) bigrams.add(bigram);
  }

  const triggerTokens = new Set();
  const triggerPhrases = new Set();
  const triggerBigrams = new Set();
  const triggerMatch = TRIGGER_INTRO_RE.exec(positive);
  if (triggerMatch) {
    const triggerText = positive.slice(triggerMatch.index + triggerMatch[0].length);
    const segments = triggerText
      .split(/[,;]+|\b(?:or|and)\b/i)
      .map((segment) => segment.trim())
      .filter(Boolean);
    for (const segment of segments) {
      const segTokens = tokenizeClause(segment);
      if (segTokens.length === 0) continue;
      for (const token of segTokens) triggerTokens.add(token);
      for (const bigram of extractBigramsFromTokens(segTokens)) triggerBigrams.add(bigram);
      if (segTokens.length >= 2) {
        triggerPhrases.add(segTokens.join(' '));
      }
    }
  }

  return { tokens, bigrams, triggerTokens, triggerPhrases, triggerBigrams };
}

export function computeDescriptionCollision(descA, descB) {
  const a = extractDescriptionFeatures(descA ?? '');
  const b = extractDescriptionFeatures(descB ?? '');

  const tokenJaccard = jaccard(a.tokens, b.tokens);
  const bigramJaccard = jaccard(a.bigrams, b.bigrams);

  const hasTriggers = a.triggerTokens.size > 0 || b.triggerTokens.size > 0;
  const triggerTokenJaccard = hasTriggers ? jaccard(a.triggerTokens, b.triggerTokens) : tokenJaccard;
  const triggerPhraseJaccard = (a.triggerPhrases.size > 0 || b.triggerPhrases.size > 0)
    ? jaccard(a.triggerPhrases, b.triggerPhrases)
    : 0;
  const triggerBigramJaccard = (a.triggerBigrams.size > 0 || b.triggerBigrams.size > 0)
    ? jaccard(a.triggerBigrams, b.triggerBigrams)
    : 0;

  const triggerOverlap = Math.max(triggerTokenJaccard, triggerPhraseJaccard, triggerBigramJaccard);
  const score = round4(0.50 * tokenJaccard + 0.25 * bigramJaccard + 0.25 * triggerOverlap);

  const sharedTokens = sortedIntersection(a.tokens, b.tokens);
  const sharedBigrams = sortedIntersection(a.bigrams, b.bigrams);
  const sharedPhraseSet = new Set([
    ...sortedIntersection(a.triggerPhrases, b.triggerPhrases),
    ...sortedIntersection(a.triggerBigrams, b.triggerBigrams),
  ]);
  const sharedTriggerPhrases = [...sharedPhraseSet].sort();

  return {
    score,
    tokenJaccard: round4(tokenJaccard),
    bigramJaccard: round4(bigramJaccard),
    triggerOverlap: round4(triggerOverlap),
    sharedTokens,
    sharedBigrams,
    sharedTriggerPhrases,
  };
}

function stripLinkTarget(target) {
  let value = target.trim();
  const hash = value.indexOf('#');
  if (hash >= 0) value = value.slice(0, hash);
  const query = value.indexOf('?');
  if (query >= 0) value = value.slice(0, query);
  return value;
}

function isExternalLink(target) {
  return /^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith('//');
}

function isAbsoluteLocal(target) {
  return target.startsWith('/') || /^[A-Za-z]:[\\/]/.test(target) || target.startsWith('\\\\');
}

function inspectReferences(skillDir, body) {
  const linkedReferences = new Set();
  const brokenReferenceLinks = [];

  for (const { target, line } of extractLinkTargets(body)) {
    if (isExternalLink(target)) continue;
    const stripped = stripLinkTarget(target);
    if (!stripped) continue;
    const normalized = stripped.replace(/^\.\//, '');
    if (!normalized.startsWith('references/')) continue;

    if (isAbsoluteLocal(stripped)) {
      brokenReferenceLinks.push({ target, line, reason: 'absolute-path' });
      continue;
    }
    let decoded;
    try {
      decoded = decodeURIComponent(normalized);
    } catch {
      decoded = normalized;
    }
    try {
      const resolvedTarget = assertNoSymlinks(skillDir, decoded);
      if (!existsSync(resolvedTarget) || !lstatSync(resolvedTarget).isFile()) {
        brokenReferenceLinks.push({ target, line, reason: 'missing' });
      } else {
        linkedReferences.add(decoded);
      }
    } catch {
      brokenReferenceLinks.push({ target, line, reason: 'unsafe-path' });
    }
  }

  const referencesDir = resolve(skillDir, 'references');
  const files = [];
  const unlinkedReferences = [];
  const deepReferences = [];
  const missingTocReferences = [];
  let totalBytes = 0;
  let totalTokens = 0;

  if (existsSync(referencesDir) && statSync(referencesDir).isDirectory()) {
    let refPaths = [];
    try {
      refPaths = walkFiles(referencesDir);
    } catch {
      refPaths = [];
    }
    for (const refRel of refPaths) {
      const skillRel = `references/${refRel}`;
      const abs = resolve(referencesDir, refRel);
      const content = readFileSync(abs, 'utf8');
      const bytes = Buffer.byteLength(content, 'utf8');
      const lines = content.split('\n').length;
      const estimatedTokens = estimateTokens(content);
      totalBytes += bytes;
      totalTokens += estimatedTokens;
      files.push({ path: skillRel, bytes, lines, estimatedTokens });

      if (refRel.split('/').length > 1) deepReferences.push(skillRel);
      if (!linkedReferences.has(skillRel)) unlinkedReferences.push(skillRel);
      if (lines > REFERENCE_HOST_BUDGETS.referenceTocMinLines && !TOC_HEADING_RE.test(content)) {
        missingTocReferences.push(skillRel);
      }
    }
  }

  return {
    count: files.length,
    totalBytes,
    totalTokens,
    linkedReferences: [...linkedReferences].sort(),
    brokenReferenceLinks,
    unlinkedReferences: unlinkedReferences.sort(),
    deepReferences: deepReferences.sort(),
    missingTocReferences: missingTocReferences.sort(),
    files,
  };
}

export function analyzeCatalogHealth({
  root,
  skillsRoot,
  collisionThreshold = DEFAULT_COLLISION_THRESHOLD,
} = {}) {
  if (typeof collisionThreshold !== 'number' || !Number.isFinite(collisionThreshold)
      || collisionThreshold < 0 || collisionThreshold > 1) {
    throw new Error('collisionThreshold must be a finite number between 0 and 1.');
  }

  const resolvedRoot = resolve(root ?? process.cwd());
  const resolvedSkillsRoot = resolve(skillsRoot ?? resolve(resolvedRoot, 'skills'));
  if (!existsSync(resolvedSkillsRoot) || !statSync(resolvedSkillsRoot).isDirectory()) {
    throw new Error(`Skills directory not found: ${resolvedSkillsRoot}`);
  }

  const discovered = discoverSkills(resolvedSkillsRoot);
  const skills = [];
  const parseErrors = [];

  for (const entry of discovered) {
    const skillFile = resolve(entry.dir, 'SKILL.md');
    const relPath = relative(resolvedRoot, skillFile).split(sep).join('/');
    let content;
    try {
      content = readFileSync(skillFile, 'utf8');
    } catch (error) {
      parseErrors.push({ skill: entry.name, path: relPath, message: error.message });
      continue;
    }

    let parsed;
    try {
      parsed = parseFrontmatter(content);
    } catch (error) {
      parseErrors.push({ skill: entry.name, path: relPath, message: error.message });
      continue;
    }

    const name = typeof parsed.data?.name === 'string' ? parsed.data.name : entry.name;
    const description = typeof parsed.data?.description === 'string' ? parsed.data.description : '';
    const body = parsed.body ?? '';

    const nameBytes = Buffer.byteLength(name, 'utf8');
    const descriptionBytes = Buffer.byteLength(description, 'utf8');
    const metadataBytes = nameBytes + descriptionBytes;
    const metadataChars = name.length + description.length;
    const metadataTokens = estimateTokens(`${name} ${description}`);

    const bodyLines = body.split('\n').length;
    const bodyBytes = Buffer.byteLength(body, 'utf8');
    const bodyTokens = estimateTokens(body);

    let bodyStatus = 'ok';
    if (bodyLines > REFERENCE_HOST_BUDGETS.bodyMaxLines || bodyTokens > REFERENCE_HOST_BUDGETS.bodyMaxTokens) {
      bodyStatus = 'over-budget';
    } else if (bodyLines > REFERENCE_HOST_BUDGETS.bodyWarnLines || bodyTokens > REFERENCE_HOST_BUDGETS.bodyWarnTokens) {
      bodyStatus = 'warn';
    }

    const boundary = hasExplicitNegativeBoundary(description);
    const references = inspectReferences(entry.dir, body);

    skills.push({
      name,
      path: relPath,
      description,
      level1: {
        nameBytes,
        descriptionBytes,
        totalBytes: metadataBytes,
        totalChars: metadataChars,
        estimatedTokens: metadataTokens,
      },
      level2: {
        lines: bodyLines,
        bytes: bodyBytes,
        estimatedTokens: bodyTokens,
        status: bodyStatus,
      },
      boundary,
      references,
    });
  }

  // N6: Pairwise description collisions.
  const pairs = [];
  for (let i = 0; i < skills.length; i += 1) {
    for (let j = i + 1; j < skills.length; j += 1) {
      const result = computeDescriptionCollision(skills[i].description, skills[j].description);
      pairs.push({
        skillA: skills[i].name,
        skillB: skills[j].name,
        ...result,
        flagged: result.score >= collisionThreshold,
      });
    }
  }

  pairs.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.skillA !== b.skillA) return a.skillA < b.skillA ? -1 : 1;
    return a.skillB < b.skillB ? -1 : a.skillB > b.skillB ? 1 : 0;
  });

  const flaggedPairs = pairs.filter((pair) => pair.flagged);
  const topPairs = pairs.filter((pair) => pair.score > 0).slice(0, 10);

  // N7: Level 1 aggregate budget & progressive-disclosure summary.
  const totalMetadataBytes = skills.reduce((sum, s) => sum + s.level1.totalBytes, 0);
  const totalMetadataChars = skills.reduce((sum, s) => sum + s.level1.totalChars, 0);
  const totalMetadataTokens = skills.reduce((sum, s) => sum + s.level1.estimatedTokens, 0);
  const averageMetadataTokens = skills.length > 0 ? round2(totalMetadataTokens / skills.length) : 0;

  const hostBudgets = {
    codexListingCapChars: {
      limit: REFERENCE_HOST_BUDGETS.codexListingCapChars,
      used: totalMetadataChars,
      percentUsed: round2((totalMetadataChars / REFERENCE_HOST_BUDGETS.codexListingCapChars) * 100),
      withinBudget: totalMetadataChars <= REFERENCE_HOST_BUDGETS.codexListingCapChars,
    },
    context128kOnePercentTokens: {
      limit: REFERENCE_HOST_BUDGETS.context128kOnePercentTokens,
      used: totalMetadataTokens,
      percentUsed: round2((totalMetadataTokens / REFERENCE_HOST_BUDGETS.context128kOnePercentTokens) * 100),
      withinBudget: totalMetadataTokens <= REFERENCE_HOST_BUDGETS.context128kOnePercentTokens,
    },
    context200kOnePercentTokens: {
      limit: REFERENCE_HOST_BUDGETS.context200kOnePercentTokens,
      used: totalMetadataTokens,
      percentUsed: round2((totalMetadataTokens / REFERENCE_HOST_BUDGETS.context200kOnePercentTokens) * 100),
      withinBudget: totalMetadataTokens <= REFERENCE_HOST_BUDGETS.context200kOnePercentTokens,
    },
  };

  const skillsMissingNegativeBoundary = skills
    .filter((s) => !s.boundary.hasNegativeBoundary)
    .map((s) => s.name);

  const overBudgetBodies = skills
    .filter((s) => s.level2.status !== 'ok')
    .map((s) => ({
      name: s.name,
      status: s.level2.status,
      lines: s.level2.lines,
      estimatedTokens: s.level2.estimatedTokens,
    }));

  const referenceIssues = skills
    .filter((s) => (
      s.references.brokenReferenceLinks.length > 0
      || s.references.unlinkedReferences.length > 0
      || s.references.deepReferences.length > 0
      || s.references.missingTocReferences.length > 0
    ))
    .map((s) => ({
      name: s.name,
      brokenReferenceLinks: s.references.brokenReferenceLinks,
      unlinkedReferences: s.references.unlinkedReferences,
      deepReferences: s.references.deepReferences,
      missingTocReferences: s.references.missingTocReferences,
    }));

  const remediations = [];
  if (flaggedPairs.length > 0) {
    remediations.push(`Review ${flaggedPairs.length} description pair(s) at or above threshold ${collisionThreshold} and sharpen distinct triggers or negative boundaries.`);
  }
  if (skillsMissingNegativeBoundary.length > 0) {
    remediations.push(`Add explicit negative boundaries ("not for", "unlike", "avoid", or "instead of") to: ${skillsMissingNegativeBoundary.join(', ')}.`);
  }
  if (overBudgetBodies.length > 0) {
    remediations.push(`Move conditional detail into references/ for over-budget SKILL.md bodies: ${overBudgetBodies.map((b) => b.name).join(', ')}.`);
  }
  if (referenceIssues.length > 0) {
    remediations.push(`Fix reference link, depth, or TOC issues in: ${referenceIssues.map((r) => r.name).join(', ')}.`);
  }
  if (!hostBudgets.codexListingCapChars.withinBudget) {
    remediations.push(`Total Level 1 metadata (${totalMetadataChars} chars) exceeds the 8,000-char Codex listing reference cap; tighten descriptions.`);
  }

  return {
    schemaVersion: 1,
    reportOnly: true,
    skillCount: skills.length,
    parseErrors,
    collisions: {
      threshold: collisionThreshold,
      totalPairsEvaluated: pairs.length,
      flaggedCount: flaggedPairs.length,
      flaggedPairs,
      topPairs,
    },
    budget: {
      level1: {
        totalBytes: totalMetadataBytes,
        totalChars: totalMetadataChars,
        totalEstimatedTokens: totalMetadataTokens,
        averageEstimatedTokensPerSkill: averageMetadataTokens,
        hostBudgets,
      },
      overBudgetBodies,
      skillsMissingNegativeBoundary,
      referenceIssues,
    },
    skills: skills.map(({ description: _desc, ...rest }) => rest),
    remediations,
  };
}

export function formatCatalogHealthText(report) {
  const lines = [];
  lines.push(`Catalog Health Report (report-only, ${report.skillCount} skills)`);
  lines.push('');

  // Level 1 budget summary
  const l1 = report.budget.level1;
  const hb = l1.hostBudgets;
  lines.push('Level 1 Metadata Budget:');
  lines.push(`  Total: ${l1.totalBytes} bytes, ${l1.totalChars} chars, ~${l1.totalEstimatedTokens} tokens (avg ${l1.averageEstimatedTokensPerSkill} tokens/skill)`);
  lines.push(`  Codex 8,000-char cap: ${hb.codexListingCapChars.used}/${hb.codexListingCapChars.limit} chars (${hb.codexListingCapChars.percentUsed}%) [${hb.codexListingCapChars.withinBudget ? 'within' : 'exceeds'}]`);
  lines.push(`  1% of 128k context (1,280 tok): ${hb.context128kOnePercentTokens.used}/${hb.context128kOnePercentTokens.limit} tokens (${hb.context128kOnePercentTokens.percentUsed}%) [${hb.context128kOnePercentTokens.withinBudget ? 'within' : 'exceeds'}]`);
  lines.push(`  1% of 200k context (2,000 tok): ${hb.context200kOnePercentTokens.used}/${hb.context200kOnePercentTokens.limit} tokens (${hb.context200kOnePercentTokens.percentUsed}%) [${hb.context200kOnePercentTokens.withinBudget ? 'within' : 'exceeds'}]`);
  lines.push('');

  // Collisions
  lines.push(`Description Collisions (N6, threshold >= ${report.collisions.threshold}):`);
  lines.push(`  Pairs evaluated: ${report.collisions.totalPairsEvaluated}, flagged: ${report.collisions.flaggedCount}`);
  if (report.collisions.topPairs.length === 0) {
    lines.push('  No lexical overlaps found.');
  } else {
    for (const pair of report.collisions.topPairs) {
      const flag = pair.flagged ? '[FLAG] ' : '       ';
      const triggers = pair.sharedTriggerPhrases.length > 0
        ? ` | shared triggers: ${pair.sharedTriggerPhrases.slice(0, 3).join(', ')}`
        : '';
      lines.push(`  ${flag}${pair.skillA} <-> ${pair.skillB}: score=${pair.score} (tok=${pair.tokenJaccard}, bi=${pair.bigramJaccard}, trig=${pair.triggerOverlap})${triggers}`);
    }
  }
  lines.push('');

  // Boundaries & Progressive disclosure
  lines.push('Boundaries & Progressive Disclosure (N7):');
  lines.push(`  Missing negative boundary: ${report.budget.skillsMissingNegativeBoundary.length === 0 ? 'none' : report.budget.skillsMissingNegativeBoundary.join(', ')}`);
  lines.push(`  Over-budget bodies (>400 lines or >4000 tokens): ${report.budget.overBudgetBodies.length === 0 ? 'none' : report.budget.overBudgetBodies.map((b) => `${b.name} (${b.lines} lines, ~${b.estimatedTokens} tok, ${b.status})`).join(', ')}`);
  lines.push(`  Reference issues: ${report.budget.referenceIssues.length === 0 ? 'none' : report.budget.referenceIssues.map((r) => r.name).join(', ')}`);

  if (report.parseErrors.length > 0) {
    lines.push('');
    lines.push('Parse Errors:');
    for (const err of report.parseErrors) {
      lines.push(`  ${err.path}: ${err.message}`);
    }
  }

  if (report.remediations.length > 0) {
    lines.push('');
    lines.push('Suggested Remediations (review-only):');
    for (const hint of report.remediations) {
      lines.push(`  - ${hint}`);
    }
  }

  return lines.join('\n');
}
