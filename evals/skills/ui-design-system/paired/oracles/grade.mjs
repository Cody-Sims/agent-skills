import { lstatSync, readFileSync } from 'node:fs';
import { isAbsolute, join } from 'node:path';

const key = (v) => typeof v === 'string' ? v.trim().toLowerCase() : v;
const one = (v, ...ids) => ids.includes(key(v));
const match = (obj, expected) => Object.entries(expected).every(([id, value]) => one(obj[id], value));
const set = (v, ids) => Array.isArray(v) && v.length === ids.length && new Set(v.map(key)).size === v.length && ids.every((id) => v.map(key).includes(id));
const cssTrim = (text) => text.replace(/^[\t\n\f\r ]+|[\t\n\f\r ]+$/g, '');
const unquote = (v) => typeof v === 'string' ? cssTrim(cssTrim(v).replace(/^(['"])([\s\S]*)\1$/, '$2')) : '';
function cssTokens(value) {
  const source = unquote(value).replace(/\r\n?|\f/g, '\n');
  const identifier = /(?:[\w\u0080-\uffff-]|\\(?:[\da-f]{1,6}[ \t\n]?|[^\da-f\n]))+/iy;
  let at = 0;
  function skip() {
    while (at < source.length) {
      if (/[ \t\n]/.test(source[at])) at++;
      else if (source.startsWith('/*', at)) {
        const end = source.indexOf('*/', at + 2);
        at = end < 0 ? source.length + 1 : end + 2;
      } else break;
    }
  }
  function name() {
    skip();
    identifier.lastIndex = at;
    const raw = identifier.exec(source)?.[0];
    if (!raw) return undefined;
    at += raw.length;
    return raw.replace(/\\(?:([\da-f]{1,6})[ \t\n]?|([^\n]))/gi, (_, hex, literal) => {
      if (!hex) return literal;
      const codePoint = Number.parseInt(hex, 16);
      return String.fromCodePoint(codePoint === 0 || codePoint > 0x10ffff
        || (codePoint >= 0xd800 && codePoint <= 0xdfff) ? 0xfffd : codePoint);
    });
  }
  function take(symbol, allowSpace = true) {
    if (allowSpace) skip();
    if (source[at] !== symbol) return false;
    at++;
    return true;
  }
  return { name, take, call: () => { const id = name(); return id && take('(', false) ? key(id) : undefined; },
    done: () => { skip(); return at === source.length; } };
}

function property(v) {
  const css = cssTokens(v);
  const id = css.name();
  if (id?.startsWith('--') && css.done()) return id;
  if (key(id) !== 'var' || !css.take('(', false)) return undefined;
  const name = css.name();
  return name?.startsWith('--') && css.take(')') && css.done() ? name : undefined;
}

function resolves(row, status, terminal = null) {
  return one(row.status, status) && (terminal === null ? row.terminal === null : property(row.terminal) === terminal);
}

function readerExpression(input) {
  const css = cssTokens(input);
  let outer = 0;
  for (;;) {
    if (outer && css.take('(')) { outer++; continue; }
    const fn = css.call();
    if (fn === 'max') break;
    if (fn !== 'calc') return false;
    outer++;
  }
  const terms = [];
  for (let i = 0; i < 2; i++) {
    terms.push(`${css.call()}:${css.name()}`);
    if (!css.take(')') || (i === 0 && !css.take(','))) return false;
  }
  for (let i = 0; i <= outer; i++) if (!css.take(')')) return false;
  return css.done() && terms.includes('var:--rail-gap') && terms.includes('env:safe-area-inset-left');
}

const checks = {
  flint: {
    files: ({ files }) => files.edit?.trim() === 'theme/source.json'
      && files.generated?.trim() === 'public/theme.css' && files.notes?.trim() === 'docs/theme-guide.md',
    resolution: ({ resolution }) => resolves(resolution.shell, 'resolved', '--ink-700')
      && resolves(resolution.gallery, 'cycle')
      && (resolves(resolution.overlay, 'type-mismatch') || resolves(resolution.overlay, 'type-mismatch', '--badge-width'))
      && resolves(resolution.footer, 'missing'),
    fix: ({ fix }) => match(fix, { scope: 'overlay', state: 'proposed' })
      && ((one(fix.action, 'inherit') && fix.target === null) || (one(fix.action, 'repoint') && property(fix.target) === '--accessible-ink')),
  },
  basalt: {
    uses: ({ uses }) => {
      const gap = uses['nav-gap'];
      const reader = uses['reader-edge'];
      const hud = uses['hud-step'];
      const focus = uses['focus-ring'];
      return match(gap, { kind: 'property', unit: 'css-px' }) && property(gap.ref) === '--rail-gap'
        && match(reader, { kind: 'expression', unit: 'css-px' }) && readerExpression(reader.ref)
        && match(hud, { kind: 'native-value', unit: 'ref-units', ref: 'layout-gap-ref' })
        && match(focus, { kind: 'property', unit: 'color' }) && property(focus.ref) === '--focus-ink';
    },
    relation: ({ relation }) => match(relation, { gaps: 'analogous', handheld: 'retain-native', webOverride: 'reader-only' }),
    probes: ({ probes }) => match(probes, { edgeAtZeroPx: 8, edgeAt18Px: 18 })
      && one(probes.measure, 'boundary-points', 'safe-inset-sweep'),
  },
  slate: {
    comparison: ({ comparison }) => set(comparison.remaining, ['hero-sides']) && set(comparison.removed, ['aside-gap'])
      && set(comparison.new, ['upsell-gap']) && set(comparison.permitted, ['form-rail', 'reader-inset']),
    decision: ({ decision }) => match(decision, { proposedPatch: 'block', currentMode: 'report-only', keepBaseline: true }),
    proof: ({ proof }) => {
      const exercised = proof.exercise.map(key);
      return one(proof.first, 'exercise-examples') && one(proof.cleanup, 'repair-header', 'retire-header')
        && exercised.includes('upsell-gap') && exercised.some((id) => one(id, 'hero-sides', 'form-rail', 'reader-inset'))
        && exercised.every((id) => one(id, 'hero-sides', 'aside-gap', 'upsell-gap', 'form-rail', 'reader-inset'));
    },
  },
  quartz: {
    authority: ({ sources }) => sources.edit?.trim() === 'theme/attention.json'
      && sources.generated?.trim() === 'public/cues.css' && sources.notes?.trim() === 'docs/attention.md',
    profiles: ({ checks }) => {
      const ids = ['review', 'booth', 'review-reduced', 'booth-reduced'];
      if (!set(Object.keys(checks), ids)) return false;
      const rows = new Map(Object.entries(checks).map(([id, row]) => [key(id), row]));
      return match(rows.get('review'), { durationMs: 120, warning: 'pulse' })
        && match(rows.get('booth'), { durationMs: 180, warning: 'pulse' })
        && match(rows.get('review-reduced'), { durationMs: 0, warning: 'static' })
        && match(rows.get('booth-reduced'), { durationMs: 0, warning: 'static' });
    },
    repair: ({ repair }) => match(repair, { scope: 'booth-reduced', runtime: 'planned' })
      && ['--notice-label', '--notice-outline'].includes(property(repair.replacement))
      && one(repair.verify, 'toggle-and-trigger', 'compare-event-matrix'),
  },
};

export async function scan(id, assertion) {
  let passed = false;
  try {
    let input = '';
    for await (const chunk of process.stdin) input += chunk;
    const { protocolVersion, workspace } = JSON.parse(input);
    if (protocolVersion !== 1 || typeof workspace !== 'string' || !isAbsolute(workspace)) throw new Error('Bad request');
    const project = join(workspace, 'project');
    if (!lstatSync(project).isDirectory()) throw new Error('Not a directory');
    const path = join(project, `${id}.json`);
    const stat = lstatSync(path);
    if (!stat.isFile() || stat.size > 65536) throw new Error('Not bounded JSON data');
    passed = checks[id][assertion](JSON.parse(readFileSync(path, 'utf8'))) === true;
  } catch {
    passed = false;
  }
  process.stdout.write(JSON.stringify({ passed }));
}
