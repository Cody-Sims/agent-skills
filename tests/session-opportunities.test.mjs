import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

import { analyzeSessionSignals } from '../scripts/lib/session-opportunities.mjs';

const digest = (label) => createHash('sha256').update(label).digest('hex');
const scopes = [digest('example-repo-a'), digest('example-repo-b')];
const catalog = ['fixture-review'];

function signals(topic, artifact = 'new-skill', skill, repositoryScopes = [scopes[0], scopes[0], scopes[1]]) {
  return repositoryScopes.map((scope, index) => ({
    session: digest(`example-session-${index}`),
    scope,
    topic,
    artifact,
    ...(skill === undefined ? {} : { skill }),
  }));
}

test('proposes a new skill across repository scopes without counting repeated observations', () => {
  const observations = signals('fixture-generation');
  observations.push(observations[0], observations[2]);

  assert.deepEqual(analyzeSessionSignals({ observations, catalog }), {
    schemaVersion: 1,
    candidates: [{
      topic: 'fixture-generation',
      artifact: 'new-skill',
      evidence: { distinctSessions: 3, distinctScopes: 2 },
    }],
    suppressed: {},
  });
});

test('withholds evidence from fewer than three distinct sessions even with repeated observations', () => {
  const [first, , third] = signals('fixture-generation');
  const observations = [first, third, first, third, first];
  assert.deepEqual(analyzeSessionSignals({ observations, catalog }), {
    schemaVersion: 1,
    candidates: [],
    suppressed: { 'insufficient-sessions': 1 },
  });
});

test('does not count missing repository attribution as a second known scope', () => {
  const observations = signals('fixture-generation', 'new-skill', undefined, [scopes[0], null, null]);
  assert.deepEqual(analyzeSessionSignals({ observations, catalog }), {
    schemaVersion: 1,
    candidates: [],
    suppressed: { 'insufficient-scopes': 1 },
  });
});

test('rejects malformed, nonpublic, or incomplete input without reporting any supplied data', () => {
  const observations = signals('fixture-generation');
  const options = { observations, catalog };
  const privateExample = 'local-only-example';
  const malformed = {
    'extra observation field': { ...observations[0], prompt: privateExample },
    'missing scope': { session: observations[0].session, topic: 'fixture-generation', artifact: 'new-skill' },
    'unhashed scope': { ...observations[0], scope: '/example/worktree' },
    'noncanonical session hash': { ...observations[0], session: observations[0].session.toUpperCase() },
    'opaque topic': { ...observations[0], topic: observations[0].session },
    'unrecognized artifact': { ...observations[0], artifact: privateExample },
  };
  const rejected = { schemaVersion: 1, candidates: [], suppressed: { 'invalid-input': 1 } };
  for (const [label, observation] of Object.entries(malformed)) {
    assert.deepEqual(analyzeSessionSignals({ ...options, observations: [...observations, observation] }), rejected, label);
  }
  assert.deepEqual(analyzeSessionSignals({ ...options, observations: Array(1) }), rejected);
  assert.deepEqual(analyzeSessionSignals({ ...options, catalog: undefined }), rejected);
  assert.deepEqual(analyzeSessionSignals({ ...options, knownOpportunities: ['/example/backlog'] }), rejected);
});

test('rejects conflicting known attribution for the same session rather than inflating scope coverage', () => {
  const observations = signals('fixture-generation', 'new-skill', undefined, Array(3).fill(scopes[0]));
  observations.push({ ...observations[0], scope: scopes[1] });
  assert.deepEqual(analyzeSessionSignals({ observations, catalog }), {
    schemaVersion: 1,
    candidates: [],
    suppressed: { 'conflicting-scopes': 1 },
  });
});

test('suppresses backlog topics and catalog name overlap without blocking distinct topics', () => {
  const observations = [
    ...signals('fixture-review'),
    ...signals('review-fixture-checklist'),
    ...signals('sample-generation'),
    ...signals('fixture-generation'),
  ];
  assert.deepEqual(analyzeSessionSignals({
    observations: observations.reverse(),
    catalog,
    knownOpportunities: ['sample-generation', 'sample-generation'],
  }), {
    schemaVersion: 1,
    candidates: [{
      topic: 'fixture-generation',
      artifact: 'new-skill',
      evidence: { distinctSessions: 3, distinctScopes: 2 },
    }],
    suppressed: { 'catalog-overlap': 2, 'known-opportunity': 1 },
  });
});

test('uses only matching repair evidence when the same topic is also classified as a new skill', () => {
  const topic = 'fixture-review-checklist';
  const additions = signals(topic);
  const repairs = signals(topic, 'repair-skill', 'fixture-review', [scopes[0], scopes[0], null]);

  assert.deepEqual(analyzeSessionSignals({ observations: [...additions, ...repairs], catalog }), {
    schemaVersion: 1,
    candidates: [{
      topic,
      artifact: 'repair-skill',
      skill: 'fixture-review',
      evidence: { distinctSessions: 3, distinctScopes: 1 },
    }],
    suppressed: {},
  });
  assert.deepEqual(analyzeSessionSignals({ observations: [...additions, repairs[0]], catalog }), {
    schemaVersion: 1,
    candidates: [],
    suppressed: { 'insufficient-sessions': 1 },
  });
});

test('suppresses a topic with competing ownership or a repair that contradicts a matching catalog name', () => {
  const observations = [
    ...signals('template-checks', 'repair-skill', 'fixture-review'),
    ...signals('template-checks', 'repair-skill', 'markdown-preview').slice(0, 1),
    ...signals('fixture-review'),
    ...signals('fixture-review', 'repair-skill', 'markdown-preview'),
    ...signals('example-review'),
    ...signals('example-review', 'pack').slice(0, 1),
  ];
  assert.deepEqual(analyzeSessionSignals({ observations, catalog: [...catalog, 'markdown-preview'] }), {
    schemaVersion: 1,
    candidates: [],
    suppressed: { 'mixed-targets': 3 },
  });
});

test('keeps malformed target assignments and non-skill artifacts proposal-inactive', () => {
  const observations = [
    ...signals('missing-repair-target', 'repair-skill'),
    ...signals('unknown-repair-target', 'repair-skill', 'unlisted-skill'),
    ...signals('replacement-skill', 'new-skill', 'fixture-review'),
    ...signals('fixture-pack', 'pack'),
    ...signals('fixture-triage', 'agent'),
    ...signals('fixture-policy', 'repo-instructions'),
    ...signals('local-preference', 'personal'),
  ];
  assert.deepEqual(analyzeSessionSignals({ observations, catalog }), {
    schemaVersion: 1,
    candidates: [],
    suppressed: { 'invalid-target': 3, 'non-actionable': 4 },
  });
});
