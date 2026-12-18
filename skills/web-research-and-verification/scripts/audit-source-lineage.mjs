const MAX_BYTES = 64 * 1024;
const MAX_CLAIMS = 32;
const MAX_OBSERVATIONS = 64;

function requireShape(value, keys) {
  if (!value || typeof value !== 'object' || Array.isArray(value)
      || Object.keys(value).length !== keys.length || keys.some(key => !Object.hasOwn(value, key))) {
    throw new Error('unexpected fields or object shape');
  }
}

function requireLabel(value) {
  if (typeof value !== 'string' || value.length > 64
      || !/^[A-Za-z0-9]/.test(value) || /[^A-Za-z0-9._:+-]/.test(value)) {
    throw new Error('invalid identifier or version label');
  }
}

function rejectDuplicateMembers(text) {
  const containers = [];
  let previous;
  for (const [token] of text.matchAll(/"(?:\\.|[^"\\])*"|[{}[\]:]/gs)) {
    if (token === '{') containers.push(new Set());
    if (token === '[') containers.push(null);
    if (token === '}' || token === ']') containers.pop();
    if (token === ':') {
      const members = containers.at(-1);
      const key = JSON.parse(previous);
      if (members.has(key)) throw new Error('duplicate JSON member');
      members.add(key);
    }
    previous = token;
  }
}

function validateInput(input) {
  requireShape(input, ['schemaVersion', 'claims']);
  if (input.schemaVersion !== 1 || !Array.isArray(input.claims)
      || input.claims.length === 0 || input.claims.length > MAX_CLAIMS) {
    throw new Error('expected schemaVersion 1 and 1–32 claims');
  }
  const claimIds = new Set();
  for (const claim of input.claims) {
    requireShape(claim, ['id', 'version', 'observations']);
    requireLabel(claim.id);
    requireLabel(claim.version);
    if (claimIds.has(claim.id)) throw new Error('duplicate claim identifier');
    claimIds.add(claim.id);
    if (!Array.isArray(claim.observations) || claim.observations.length > MAX_OBSERVATIONS) {
      throw new Error('expected at most 64 observations per claim');
    }

    const observationIds = new Set();
    for (const observation of claim.observations) {
      const kind = observation?.kind;
      const keys = ['id', 'version', 'status', 'kind'];
      if (kind === 'firsthand') keys.push('originId');
      else if (kind === 'copy') keys.push('sourceId');
      else if (kind !== 'unknown') throw new Error('invalid observation kind');
      requireShape(observation, keys);
      requireLabel(observation.id);
      if (observation.version !== null) requireLabel(observation.version);
      if (!['active', 'withdrawn', 'superseded', 'unknown'].includes(observation.status)) {
        throw new Error('invalid observation status');
      }
      if (kind === 'firsthand') requireLabel(observation.originId);
      if (kind === 'copy') requireLabel(observation.sourceId);
      if (observationIds.has(observation.id)) throw new Error('duplicate observation identifier within claim');
      observationIds.add(observation.id);
    }
  }
}

function exclusion(observation, version) {
  if (observation.status === 'withdrawn' || observation.status === 'superseded') {
    return { classification: 'inactive', reason: observation.status };
  }
  if (observation.version !== null && observation.version !== version) {
    return { classification: 'inapplicable', reason: 'version-mismatch' };
  }
  if (observation.status === 'unknown') return { classification: 'unresolved', reason: 'status-unknown' };
  if (observation.version === null) return { classification: 'unresolved', reason: 'version-unknown' };
  return null;
}

function traceCopy(observation, version, records) {
  const seen = new Set([observation.id]);
  let source = observation.sourceId;
  while (true) {
    if (seen.has(source)) return { classification: 'unresolved', reason: 'cycle' };
    seen.add(source);
    const record = records.get(source);
    if (!record) return { classification: 'unresolved', reason: 'missing-source' };
    if (exclusion(record, version)) return { classification: 'unresolved', reason: 'ineligible-source' };
    if (record.kind === 'unknown') return { classification: 'unresolved', reason: 'unknown-lineage' };
    if (record.kind === 'firsthand') return { classification: 'copy', originId: record.originId };
    source = record.sourceId;
  }
}

function auditClaim(claim) {
  const { id, version } = claim;
  const records = new Map(claim.observations.map(observation => [observation.id, observation]));
  const counts = { firsthand: 0, copy: 0, inactive: 0, inapplicable: 0, unresolved: 0, independentOrigins: 0 };
  const origins = new Set();
  const observations = claim.observations.map(observation => {
    const row = { id: observation.id };
    if (observation.kind === 'copy') row.sourceId = observation.sourceId;
    const report = exclusion(observation, version)
      ?? (observation.kind === 'firsthand' ? { classification: 'firsthand', originId: observation.originId }
        : observation.kind === 'copy' ? traceCopy(observation, version, records)
          : { classification: 'unresolved', reason: 'unknown-lineage' });
    counts[report.classification] += 1;
    if (report.classification === 'firsthand') origins.add(report.originId);
    return { ...row, ...report };
  });
  counts.independentOrigins = origins.size;
  const classification = origins.size === 0 ? 'no-active-origin'
    : origins.size === 1 ? 'one-active-origin' : 'multiple-active-origins';
  return { id, version, classification, counts, originIds: [...origins].sort(), observations };
}

async function readInput() {
  const chunks = [];
  let bytes = 0;
  for await (const chunk of process.stdin) {
    bytes += chunk.length;
    if (bytes > MAX_BYTES) throw new Error('input exceeds 64 KiB');
    chunks.push(chunk);
  }
  let text, input;
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks));
    input = JSON.parse(text);
  } catch {
    throw new Error('expected one UTF-8 JSON object');
  }
  // JSON.parse alone silently chooses the last value for an ambiguous member.
  rejectDuplicateMembers(text);
  return input;
}

try {
  if (process.argv.length !== 2) throw new Error('supply approved JSON on stdin; no arguments are accepted');
  const input = await readInput();
  validateInput(input);
  process.stdout.write(`${JSON.stringify({ schemaVersion: 1, claims: input.claims.map(auditClaim) })}\n`);
} catch (error) {
  process.stderr.write(`source-lineage: ${error.message}\n`);
  process.exitCode = 1;
}
