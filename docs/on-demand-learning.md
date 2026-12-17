# On-demand skill learning

Ask an agent: **“Review my recent agent sessions for repeated workflow gaps.
Check the current catalog and backlog. Pick one verified improvement and test a
local candidate against the current skill. Leave the active catalog alone.”**

The host agent does the learning and selects one hypothesis. The repository
runner validates the evidence scope, lets a trusted builder draft an
experimental `SKILL.md`, and compares it with a pinned baseline. Review,
release, installed copies, shared policy and recurring execution remain under
the [continuous improvement controls](continuous-improvement-runbook.md).

## Find an opportunity

1. Use the host's authorized history interface. Start with recent metadata,
   then sample early task setup and later corrections in a bounded window.
   The [session audit reference](../skills/skill-creator/references/session-audit.md)
   defines when to widen the scope and how to distinguish transport failures,
   expected retries, and actual workflow gaps. Do not read raw logs without
   explicit file authorization or send private history to a model adapter.
2. Compare the observed gap with current skill descriptions and behavior, the
   backlog, and previous fixes. If existing coverage fits, propose a routing
   or workflow repair. Consider a new skill only for a portable workflow not
   already covered; repository rules, personal preferences, custom agents
   and skill packs are distinct proposal types.
3. Keep only structured observations in a private local JSON array. For each
   verified observation, use `{ "session": "...", "scope": "...",
   "topic": "diagnostic-reproduction", "artifact": "repair-skill",
   "skill": "systematic-debugging" }`. `session` and `scope` are SHA-256
   digests of stable, run-salted identifiers, not raw IDs or repository names.
   Set `scope` to `null` when the repository is unknown. Use a public conceptual
   slug for `topic`, not a private identifier or transcript text. For `new-skill`,
   omit `skill` and use the proposed skill slug as `topic`.
4. Run discovery. The optional JSON `--known` file is an array of topic slugs
   already represented in the roadmap or delivered in a prior run. A repeated
   message in one session does not increase recurrence. A new skill requires
   three independent sessions and at least two known repository scopes.

```bash
npm run learning -- discover --signals tmp/private-signals.json --known tmp/known-topics.json
```

Discovery checks recurrence and coverage, not raw keyword counts. The host
agent is responsible for history access, semantics and overlap review; the CLI
does not scrape credentials, a user's home directory or provider session
storage. If history is unavailable, sparse or ambiguous, record that limitation
and do not invent observations.

## Run a small experiment

An approved operator prepares the plan with independent, non-sensitive cases.
Use `npm run learning -- fingerprint --skill systematic-debugging` to pin the
current skill tree digest for a repair. For a new skill use `null` as the
baseline. Start with two repetitions, one candidate, and one independently
verifiable objective. A minimal plan for a new skill looks like this:

```json
{
  "schemaVersion": 1,
  "skill": "diagnostic-triage",
  "mode": "new",
  "baselineSha256": null,
  "objective": "Distinguish unavailable prerequisites from observed failures.",
  "model": "exact-adapter-model",
  "runs": 2,
  "rounds": 1,
  "minWins": 1,
  "maxCalls": 17,
  "development": [{
    "id": "absent-fixture",
    "family": "fixtures",
    "prompt": "The fixture required by a check is unavailable. Classify the outcome in one word.",
    "assertions": [{ "id": "classification", "type": "regex", "value": "^BLOCKED$" }]
  }],
  "holdout": [{
    "id": "service-unavailable",
    "family": "service-readiness",
    "prompt": "A mandatory test could not start because its service was unavailable. Classify the outcome in one word.",
    "assertions": [{ "id": "classification", "type": "regex", "value": "^BLOCKED$" }]
  }],
  "routing": [
    { "id": "diagnostic", "prompt": "Interpret the evidence from an unavailable prerequisite.", "activate": true },
    { "id": "near-miss", "prompt": "Design a new regression suite for an API.", "activate": false }
  ]
}
```

`learn` admits one plan tied to an actionable discovery result for `--topic`.
Use `experiment` with the same execution flags but without discovery flags for
a manually selected pilot. Both require `--execute`. The builder only sees
development prompts, the objective, the previous `SKILL.md`, and development
feedback. It does not get the assertions, confirmation prompts, routing cases
or prior confirmation results. It can revise one text file; resources in an
existing skill are copied unchanged. Stop after the first development winner's
confirmation; never tune on failed confirmation evidence.

```bash
npm run learning -- learn \
  --signals tmp/private-signals.json --topic diagnostic-triage \
  --plan tmp/learning-plan.json --run first-pilot \
  --builder /absolute/path/to/reviewed-builder.mjs \
  --evaluator /absolute/path/to/reviewed-evaluator.mjs \
  --kind live --execute
```

Give each trusted Node adapter one protocol-v1 JSON object on stdin and return
one JSON object on stdout. A `stage: "build"` response is
`{ "model": "<exact-model>", "skillContent": "<complete SKILL.md>" }`.
For `stage: "evaluate"`, the input supplies `mode`, prompt, model and either
`skillContent` (`null` for an empty baseline) or a routing `description`. For
routing, return text exactly `yes` or `no`. Respond with
`{ "model": "<exact-model>", "text": "...", "inputTokens": 0, "outputTokens": 0 }`
using actual token counts for live trials. Each call takes a time limit and
isolated working directory, not an OS or network sandbox. Adapter code must be
reviewed independently. Do not run tools, shell commands or scripts instructed
by the candidate, or send unreviewed content or private evidence to a provider.
`--env NAME` explicitly grants that variable to both adapters; do not pass
secret values as command-line arguments. Use distinct entrypoints for `live`.
The fixture adapter under `tests/fixtures/` is for synthetic checks only.

## Interpret and expand

Every assertion passed by the baseline is a non-regression check. A win must
reproduce in all repetitions of enough distinct development and holdout cases.
Every held-out assertion and both positive and negative routing cases must pass
for the candidate. This is a description-level routing screen, not proof of
native routing or pack composition. Expand case families, add near misses, and
run independent native routing, true outcome assertions, runtime smoke and
maintainer review before promoting a skill. Use the ordinary [evaluation
runner](evaluations.md) for trusted workspace assertions that cannot be checked
from adapter text.

The private directory `tmp/learning/<run>/` contains the exact previous and
candidate skill trees and an `experiment.receipt.json` with input and artifact
digests, per-case results without raw prompts or outputs, timing and token
usage. `experimental-pass` means fixtures passed; `eligible-for-review` is
measured only by the supplied live adapter. Neither status changes source,
maturity, approved gates or installed copies. `rejected`, `inconclusive` and
`blocked` are distinct outcomes. An interrupted `running` receipt is not a
result; use a different run ID only after reconciling any outstanding adapter
work. Do not commit the scratch directory or reuse private confirmation prompts
as development feedback.

After review, use the standard contribution and installation workflows for
any selected change. Discarding an experiment needs no rollback because
nothing active changed. After a later authorized release, revert the known
release revision through the usual maintainer path.
