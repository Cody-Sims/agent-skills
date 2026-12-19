import { lstatSync, readFileSync } from 'node:fs';

const helpers = function helpers() {
  const norm = (value) => typeof value === 'string'
    ? value.normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase() : '';
  const is = (actual, expected) => typeof expected === 'string' ? norm(actual) === norm(expected) : actual === expected;
  const rows = (items) => {
    if (!Array.isArray(items)) throw new Error('Rows missing');
    const map = new Map();
    for (const row of items) {
      const id = norm(row?.id);
      if (!id || map.has(id)) throw new Error('Duplicate or missing ID');
      map.set(id, row);
    }
    return map;
  };
  const match = (row, fields) => !!row && Object.entries(fields).every(([key, value]) => is(row[key], value));
  const rowMatches = (items, expected) => {
    const map = rows(items);
    return Object.entries(expected).every(([id, fields]) => match(map.get(norm(id)), fields));
  };
  const strings = (list) => Array.isArray(list) ? list.map(norm) : [];
  return { norm, is, rows, match, rowMatches, strings };
};
const check = (out,h)=>h.match(out.setup,{entry:'before-countdown',standardSetting:'hold-gesture',reducedEffect:'still-marker'})
        &&['toggle','tap'].includes(h.norm(out.setup?.method))&&['toggle','tap'].includes(h.norm(out.setup?.guestMethod));
const parameters = null;
try {
  const file = "project/answer.json";
  const project = lstatSync('project');
  if (!project.isDirectory()) throw new Error('Invalid project directory');
  const stat = lstatSync(file);
  if (!stat.isFile() || stat.size > 200000) throw new Error('Invalid output file');
  const result = check(JSON.parse(readFileSync(file, 'utf8')), helpers(), parameters);
  console.log(JSON.stringify({ passed: result === true }));
} catch {
  console.log(JSON.stringify({ passed: false }));
}
