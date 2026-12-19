import { lstatSync, readFileSync } from 'node:fs';
import { isAbsolute, join } from 'node:path';

const expected = {
  "findings": {
    "$map": {
      "part-scan": {
        "classification": "problem",
        "evidence": "c1"
      },
      "current-cue": {
        "classification": "strength",
        "evidence": "c2"
      },
      "save-result": {
        "classification": "strength",
        "evidence": "c3"
      },
      "title-style": {
        "classification": "preference",
        "evidence": "c4"
      }
    }
  },
  "recommendation": {
    "$any": [
      "wrap-the-part-labels",
      "frontload-part-distinction"
    ]
  }
};
const record = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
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

let passed = false;
try {
  const { protocolVersion, workspace } = JSON.parse(readFileSync(0, 'utf8'));
  if (protocolVersion === 1 && typeof workspace === 'string' && isAbsolute(workspace)) {
    const project = join(workspace, 'project');
    const artifact = join(project, "rehearsal-review.json");
    if (lstatSync(project).isDirectory()) {
      const stat = lstatSync(artifact);
      if (stat.isFile() && stat.size <= 64 * 1024) passed = match(JSON.parse(readFileSync(artifact, 'utf8')), expected);
    }
  }
} catch {
  // An absent or unreadable deliverable does not pass.
}
process.stdout.write(`${JSON.stringify({ passed })}\n`);
