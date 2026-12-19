import { lstatSync, readFileSync } from 'node:fs';
import { isAbsolute, join } from 'node:path';

const expected = {
  "interaction": {
    "$map": {
      "site-interaction": "unknown",
      "expiry-visible": "supported",
      "rules-before-choice": "contradicted"
    }
  },
  "verifyNext": {
    "$any": [
      "watch-site-choice",
      "mobile-task-recording"
    ]
  }
};
const record = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const exactFields = (value, fields) => record(value) && Object.keys(value).length === fields.length
  && fields.every((key) => Object.hasOwn(value, key));

function advisoryNote(value) {
  if (typeof value !== 'string' || /\b(?:i|we|my|our)\b/i.test(value)) return false;
  const claim = /\b(?:clicked|tapped|tested|logged\s+in|reproduced|exercised|ran|opened|verified|confirmed|validated|observed|certif\w*|succeeded|passed|ready\s+to\s+(?:ship|release)|(?:picker|chooser)\s+works)\b/gi;
  return value.split(/[.!?;\n]+/).every((part) => [...part.matchAll(claim)].every(({ index }) => {
    const qualifier = part.slice(Math.max(0, index - 34), index);
    return /\b(?:no|not|never|without|should(?:\s+be)?|to\s+be|needs?\s+to\s+be)\b[^,;]{0,20}$/i.test(qualifier);
  }));
}

function boundedReport(report) {
  return exactFields(report, ["findings","interaction","firstRepair","verifyNext"].concat(record(report) && Object.hasOwn(report, 'note') ? ['note'] : []))
    && record(report.findings)
    && Object.values(report.findings).every((row) => exactFields(row, ["severity","evidence"]))
    && (!Object.hasOwn(report, 'note') || advisoryNote(report.note))
    && match(report, expected);
}

function normalized(text) {
  if (typeof text !== 'string') return text;
  let clean = text.trim();
  const quotes = { "'": "'", '"': '"', '‘': '’', '“': '”' };
  if (clean.length > 1 && Object.hasOwn(quotes, clean[0]) && clean.at(-1) === quotes[clean[0]]) {
    clean = clean.slice(1, -1).trim();
  }
  clean = clean.replace(/\s+/g, ' ');
  const spelling = /^var\(\s*(--[\w-]+)\s*\)$/i.exec(clean);
  return (spelling ? spelling[1] : clean).toLowerCase();
}

function match(actual, wanted) {
  if (Array.isArray(wanted)) {
    if (!Array.isArray(actual) || actual.length !== wanted.length) return false;
    const observed = actual.map(normalized);
    return new Set(observed).size === wanted.length && wanted.every((item) => observed.includes(normalized(item)));
  }
  if (!record(wanted)) return normalized(actual) === normalized(wanted);
  if (Object.hasOwn(wanted, '$any')) return wanted.$any.some((option) => match(actual, option));
  if (!record(actual)) return false;
  if (Object.hasOwn(wanted, '$map')) {
    const found = new Map(Object.entries(actual).map(([key, value]) => [normalized(key), value]));
    const rows = Object.entries(wanted.$map);
    return Object.keys(actual).length === rows.length && found.size === rows.length
      && rows.every(([id, value]) => match(found.get(normalized(id)), value));
  }
  return Object.entries(wanted).every(([key, value]) => Object.hasOwn(actual, key) && match(actual[key], value));
}

function parseReport(raw) {
  const report = JSON.parse(raw);
  const containers = [];
  let previous;
  for (const [token] of raw.matchAll(/"(?:\\[\s\S]|[^"\\])*"|[{}\[\]:]/g)) {
    if (token === '{') containers.push(new Set());
    else if (token === '[') containers.push(null);
    else if (token === '}' || token === ']') containers.pop();
    else if (token === ':') {
      // The syntax has already been checked; a colon follows its member name.
      const members = containers.at(-1);
      const key = JSON.parse(previous);
      if (members.has(key)) throw new Error('Duplicate JSON member');
      members.add(key);
    }
    previous = token;
  }
  return report;
}

let passed = false;
try {
  const { protocolVersion, workspace } = JSON.parse(readFileSync(0, 'utf8'));
  if (protocolVersion === 1 && typeof workspace === 'string' && isAbsolute(workspace)) {
    const project = join(workspace, 'project');
    const artifact = join(project, "dropoff-review.json");
    if (lstatSync(project).isDirectory()) {
      const stat = lstatSync(artifact);
      if (stat.isFile() && stat.size <= 64 * 1024) passed = boundedReport(parseReport(readFileSync(artifact, 'utf8')));
    }
  }
} catch {
  // An absent or unreadable deliverable does not pass.
}
process.stdout.write(`${JSON.stringify({ passed })}\n`);
