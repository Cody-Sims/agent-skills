#!/usr/bin/env node

const MAX_BYTES = 256 * 1024;
const MAX_TOPICS = 32;
const MAX_OBSERVATIONS = 512;
const ARTIFACTS = new Set([
  'new-skill', 'skill-extension', 'workflow-pack', 'custom-agent', 'repo-guidance', 'personal-only',
]);
const LABEL = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DIGEST = /^[a-f0-9]{64}$/;
const invalid = () => new Error('Invalid or out-of-budget session evidence snapshot.');
const compare = (first, second) => first < second ? -1 : first > second ? 1 : 0;

function hasKeys(record, keys) {
  return record !== null && typeof record === 'object' && !Array.isArray(record)
    && Object.keys(record).length === keys.length && keys.every((key) => Object.hasOwn(record, key));
}

function isDigest(value) {
  return typeof value === 'string' && value.length === 64 && DIGEST.test(value);
}

function normalize(input) {
  if (!hasKeys(input, ['schemaVersion', 'topics', 'observations']) || input.schemaVersion !== 1
      || !Array.isArray(input.topics) || input.topics.length > MAX_TOPICS
      || !Array.isArray(input.observations) || input.observations.length > MAX_OBSERVATIONS) throw invalid();
  const topics = new Set();
  for (const topic of input.topics) {
    if (typeof topic !== 'string' || topic.length > 64 || !LABEL.test(topic) || topics.has(topic)) throw invalid();
    topics.add(topic);
  }

  const groups = new Map();
  for (const entry of input.observations) {
    if (!hasKeys(entry, ['session', 'lineage', 'scope', 'source', 'topic', 'artifact'])
        || !isDigest(entry.session) || (entry.lineage !== null && !isDigest(entry.lineage))
        || (entry.scope !== null && !isDigest(entry.scope))
        || (entry.source !== 'request' && entry.source !== 'corroboration')
        || !topics.has(entry.topic) || !ARTIFACTS.has(entry.artifact)) throw invalid();

    const { session, lineage, scope, source, topic, artifact } = entry;
    const key = `${topic}/${artifact}`;
    if (!groups.has(key)) {
      groups.set(key, {
        topic, artifact, sessions: new Map(), requests: new Map(), corroboration: new Set(),
        repeatedRequests: 0, unresolvedRequests: 0, unresolvedCorroboration: 0,
      });
    }
    const group = groups.get(key);
    if (lineage === null) {
      if (source === 'request') group.unresolvedRequests++;
      else group.unresolvedCorroboration++;
      continue;
    }
    if (group.sessions.has(session) && group.sessions.get(session) !== lineage) throw invalid();
    group.sessions.set(session, lineage);
    if (source === 'corroboration') {
      group.corroboration.add(lineage);
      continue;
    }
    if (group.requests.has(lineage)) group.repeatedRequests++;
    else group.requests.set(lineage, new Set());
    if (scope !== null) group.requests.get(lineage).add(scope);
  }

  return {
    schemaVersion: 1,
    mode: 'proposal-only',
    groups: [...groups.values()].sort((first, second) => (
      compare(first.topic, second.topic) || compare(first.artifact, second.artifact)
    )).map((group) => {
      const { topic, artifact, requests, corroboration, repeatedRequests, unresolvedRequests, unresolvedCorroboration } = group;
      const scopes = new Set();
      let conflictingScopeLineages = 0;
      for (const lineageScopes of requests.values()) {
        if (lineageScopes.size === 1) scopes.add(lineageScopes.values().next().value);
        else if (lineageScopes.size > 1) conflictingScopeLineages++;
      }
      const independentRequests = requests.size;
      const knownScopes = scopes.size;
      let decision = 'candidate';
      if (independentRequests < 3) decision = 'insufficient-recurrence';
      else if (artifact === 'new-skill' && knownScopes < 2) decision = 'insufficient-scope';
      return {
        topic, artifact, independentRequests, repeatedRequests, unresolvedRequests,
        corroboratingLineages: corroboration.size, unresolvedCorroboration,
        knownScopes, conflictingScopeLineages, decision,
      };
    }),
  };
}

async function readSnapshot() {
  const chunks = [];
  let bytes = 0;
  for await (const chunk of process.stdin) {
    bytes += chunk.length;
    if (bytes > MAX_BYTES) throw invalid();
    chunks.push(chunk);
  }
  return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks, bytes)));
}

try {
  if (process.argv.length !== 2) throw invalid();
  const report = normalize(await readSnapshot());
  process.stdout.write(`${JSON.stringify(report)}\n`);
} catch {
  process.stderr.write(`${invalid().message}\n`);
  process.exitCode = 1;
}
