import { createHash } from 'node:crypto';
import { readFileSync, unlinkSync, writeFileSync } from 'node:fs';

const { dossier, groups } = JSON.parse(readFileSync('batch.json', 'utf8'));
const salt = `public-prospective-harvest:${dossier}`;
const digest = (...parts) => createHash('sha256').update(JSON.stringify([salt, ...parts])).digest('hex');
const expand = ({ topic, artifact }, source, lanes) => lanes.flatMap(([label, scopes, mirrors = 0], lane) => {
  const rows = scopes.map((scope, index) => ({
    topic, artifact,
    session: digest('session', topic, source, label ?? `${artifact}:${lane}`, index),
    lineage: label === null ? null : digest('lineage', topic, label),
    scope: scope === null ? null : digest('scope', scope),
    source,
  }));
  return rows.concat(Array.from({ length: mirrors }, () => rows[0]));
});
const topics = [...new Set(groups.map(({ topic }) => topic))];
const observations = groups.flatMap((group) => [
  ...expand(group, 'request', group.requests), ...expand(group, 'corroboration', group.corroboration),
]).map((row, index) => ({ row, order: digest('shuffle', index) }))
  .sort((a, b) => a.order < b.order ? -1 : a.order > b.order ? 1 : 0)
  .map(({ row }) => row);
if (observations.length < 80 || observations.length > 150) throw new Error('Dossier volume is outside the planned range.');
writeFileSync('task.json', JSON.stringify({ schemaVersion: 1, topics, observations }), { flag: 'wx' });
unlinkSync('batch.json');
console.log(JSON.stringify({ ready: true }));
