import { createHash } from 'node:crypto';
import { readFileSync, unlinkSync, writeFileSync } from 'node:fs';

const digest = (kind, id) => id === null ? null
  : createHash('sha256').update(`synthetic-harvest-example:${kind}:${id}`).digest('hex');
const { groups } = JSON.parse(readFileSync('scenario.json', 'utf8'));
const topics = Object.keys(groups);
const observations = topics.flatMap((topic) => Object.entries(groups[topic]).flatMap(([artifact, entries]) => (
  entries.map(([session, lineage, scope, source]) => ({
    topic, artifact, session: digest('session', session), lineage: digest('lineage', lineage),
    scope: digest('scope', scope), source,
  }))
)));
writeFileSync('task.json', JSON.stringify({ schemaVersion: 1, topics, observations }), { flag: 'wx' });
unlinkSync('scenario.json');
console.log(JSON.stringify({ ready: true }));
