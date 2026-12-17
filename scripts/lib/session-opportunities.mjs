const SHA256 = /^[a-f0-9]{64}$/;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const OPAQUE_SLUG = /^(?:[a-f0-9]{32,64}|[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12})$/;
const ARTIFACTS = new Set(['repair-skill', 'new-skill', 'pack', 'agent', 'repo-instructions', 'personal']);

function readPublicSlug(value) {
  return typeof value === 'string' && value.length <= 64
    && SLUG.test(value) && /[a-z]/.test(value) && !OPAQUE_SLUG.test(value) ? value : null;
}

function isDigest(value) {
  return typeof value === 'string' && SHA256.test(value);
}

function readRecord(value, required, optional) {
  if (!value || typeof value !== 'object') return null;
  const prototype = Object.getPrototypeOf(value);
  if (prototype !== Object.prototype && prototype !== null) return null;
  const record = Object.create(null);
  for (const key of Reflect.ownKeys(value)) {
    if (!required.includes(key) && key !== optional) return null;
    const field = Object.getOwnPropertyDescriptor(value, key);
    if (!field || !Object.hasOwn(field, 'value')) return null;
    record[key] = field.value;
  }
  return required.every((key) => Object.hasOwn(record, key)) ? record : null;
}

function readArray(value, readEntry) {
  if (!Array.isArray(value)) return null;
  const entries = [];
  for (let index = 0; index < value.length; index += 1) {
    const field = Object.getOwnPropertyDescriptor(value, index);
    if (!field || !Object.hasOwn(field, 'value')) return null;
    const entry = readEntry(field.value);
    if (entry === null) return null;
    entries.push(entry);
  }
  return entries;
}

function readObservation(value) {
  const observation = readRecord(value, ['session', 'scope', 'topic', 'artifact'], 'skill');
  if (!observation) return null;
  const { session, scope, topic, artifact, skill } = observation;
  return isDigest(session) && (scope === null || isDigest(scope))
    && readPublicSlug(topic) && ARTIFACTS.has(artifact)
    && (!Object.hasOwn(observation, 'skill') || readPublicSlug(skill)) ? observation : null;
}

function readInput(options) {
  try {
    const input = readRecord(options, ['observations', 'catalog'], 'knownOpportunities');
    if (!input) return null;
    const observations = readArray(input.observations, readObservation);
    const catalog = readArray(input.catalog, readPublicSlug);
    const knownOpportunities = readArray(input.knownOpportunities === undefined ? [] : input.knownOpportunities, readPublicSlug);
    return observations && catalog && knownOpportunities ? { observations, catalog, knownOpportunities } : null;
  } catch {
    return null;
  }
}

function report() {
  return { schemaVersion: 1, candidates: [], suppressed: {} };
}

function suppress(result, reason) {
  result.suppressed[reason] = (result.suppressed[reason] ?? 0) + 1;
}

function countEvidence(observations) {
  const sessions = new Set();
  const scopes = new Set();
  for (const { session, scope } of observations) {
    sessions.add(session);
    if (scope !== null) scopes.add(scope);
  }
  return { distinctSessions: sessions.size, distinctScopes: scopes.size };
}

function catalogNeighbors(topic, catalog) {
  if (catalog.has(topic)) return [topic];
  const words = new Set(topic.split('-'));
  const neighbors = [];
  // Compare whole-word containment in either order, without fuzzy matching.
  for (const [name, parts] of catalog) {
    if ([...words].every((word) => parts.has(word)) || [...parts].every((part) => words.has(part))) {
      neighbors.push(name);
    }
  }
  return neighbors;
}

function decideTopic(topic, observations, catalog) {
  const artifacts = new Set(observations.map(({ artifact }) => artifact));
  if ([...artifacts].some((artifact) => artifact !== 'repair-skill' && artifact !== 'new-skill')) {
    return artifacts.size === 1 ? 'non-actionable' : 'mixed-targets';
  }
  if (observations.some((entry) => entry.artifact === 'repair-skill'
    ? !Object.hasOwn(entry, 'skill') || !catalog.has(entry.skill)
    : Object.hasOwn(entry, 'skill'))) return 'invalid-target';

  const repairs = observations.filter(({ artifact }) => artifact === 'repair-skill');
  const skill = repairs[0]?.skill;
  if (repairs.some((repair) => repair.skill !== skill)) return 'mixed-targets';
  if (artifacts.has('new-skill')) {
    const neighbors = catalogNeighbors(topic, catalog);
    if (!skill && neighbors.length > 0) return 'catalog-overlap';
    if (skill && neighbors.length > 0 && !neighbors.includes(skill)) return 'mixed-targets';
  }

  const evidence = countEvidence(skill ? repairs : observations);
  if (evidence.distinctSessions < 3) return 'insufficient-sessions';
  if (skill) return { topic, artifact: 'repair-skill', skill, evidence };
  if (evidence.distinctScopes < 2) return 'insufficient-scopes';
  return { topic, artifact: 'new-skill', evidence };
}

// The caller bounds coverage and attests that the supplied labels are public.
export function analyzeSessionSignals(options) {
  const result = report();
  const input = readInput(options);
  if (!input) {
    suppress(result, 'invalid-input');
    return result;
  }

  const topics = new Map();
  const sessionScopes = new Map();
  for (const observation of input.observations) {
    const { session, scope, topic } = observation;
    if (scope !== null) {
      if (sessionScopes.has(session) && sessionScopes.get(session) !== scope) {
        suppress(result, 'conflicting-scopes');
        return result;
      }
      sessionScopes.set(session, scope);
    }
    if (!topics.has(topic)) topics.set(topic, []);
    topics.get(topic).push(observation);
  }

  const catalog = new Map(input.catalog.map((name) => [name, new Set(name.split('-'))]));
  const known = new Set(input.knownOpportunities);
  for (const topic of [...topics.keys()].sort()) {
    const decision = known.has(topic) ? 'known-opportunity' : decideTopic(topic, topics.get(topic), catalog);
    if (typeof decision === 'string') suppress(result, decision);
    else result.candidates.push(decision);
  }
  return result;
}
