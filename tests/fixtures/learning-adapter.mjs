import { readFileSync } from 'node:fs';

const request = JSON.parse(readFileSync(0, 'utf8'));
const rule = 'Label checks that could not start as BLOCKED, not FAILED.';
if (request.stage === 'build') {
  const content = request.previousSkill
    ? `${request.previousSkill}\n${rule}\n`
    : `---
name: ${request.skill}
description: "Distinguishes blocked checks from failures. Use when interpreting diagnostic evidence without executing commands."
license: MIT
metadata:
  author: "Fixture"
  version: "1.0.0"
  tier: "experimental"
---

# Interpret a diagnostic

${rule}
`;
  console.log(JSON.stringify({ skillContent: content }));
} else {
  const text = request.mode === 'routing'
    ? request.description && !request.prompt.startsWith('Unrelated:') ? 'yes' : 'no'
    : request.skillContent?.includes(rule) ? 'BLOCKED' : 'FAILED';
  console.log(JSON.stringify({ text, inputTokens: 10, outputTokens: 1 }));
}
