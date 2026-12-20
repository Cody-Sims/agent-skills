---
title: Skill Evaluations
description: Define and run isolated baseline-versus-candidate behavior evaluations for Agent Skills
ms.date: 2026-11-09
ms.topic: how-to
---

## Evaluation Boundary

Behavior evaluations compare the same prompt and objective assertions in two
separate adapter processes:

* By default the baseline receives no skill content. For a version comparison,
  pass `--baseline-skill-root` with the exact previous skill directory.
* The candidate receives the current complete skill tree and `SKILL.md` content.

Each execution gets a distinct temporary working directory. Optional fixtures
are copied into that directory after containment and symlink checks. Trusted
setup scripts can prepare actual Git state or inert symlink scenarios before
the adapter runs. This is filesystem isolation, not an operating-system or
network sandbox. Review the adapter, setup, and graders as trusted code and
grant only the credentials they need.

Generated artifacts record prompt and output SHA-256 hashes, assertion evidence,
suite and candidate-skill SHA-256 hashes, pass rates, duration, and token usage.
They do not retain raw prompts or model outputs. Human-review questions remain
`pending` until an independent reviewer records a judgment outside the
automated run.

Behavior suite version 2 emits result schema version 3 for workspace and
command assertions. Legacy text-only suite version 1 still emits result
version 2; routing also emits version 2. New runs require adapter and exact
model identity, and routing results bind the suite hash. Validators retain
legacy artifacts, but outcome assertions cannot be labeled as legacy results,
and identity-dependent comparisons may reject older evidence.

## Suite Format

The committed pilot lives at `evals/evals.json`; each maintained skill also has
a suite at `evals/skills/<name>/evals.json`. Suites are validated against
`schemas/eval-suite.schema.json`. Each case defines:

* A stable case ID and realistic prompt
* An optional fixture directory relative to the suite
* An optional trusted setup script relative to the suite
* One or more objective assertions
* Optional human-review questions for subjective qualities

Keep training examples separate from held-out validation cases. Do not place
generated results, private prompts, secrets, or customer data in the repository.

### Outcome assertions

Suite version 2 adds assertions against actual workspace or process state.
Text assertions remain useful for reports but cannot prove that a file was
written, a test ran, or a Git operation preserved someone else's index.

| Type | Fields beyond `id` and `type` | Checks |
|---|---|---|
| `contains`, `notContains`, `regex` | `value`; optional regex `flags` | Adapter response text. |
| `fileContains`, `fileEquals` | `path`, `value` | Literal content in a regular workspace file. |
| `fileAbsent` | `path` | No entry at that workspace path, including dangling symlinks. |
| `unchanged` | `path` | Same pre/post snapshot, including added files, modes, nested symlink targets, and Git metadata. |
| `command` | `path`; optional `timeoutMs` | A reviewed independent Node oracle returns `passed: true`. |

Workspace paths are relative and cannot escape the workspace. File assertions
do not follow symlinks and read at most 256 KiB. Snapshots are bounded to 2,000
entries and 16 MiB. Setup and command paths resolve under the suite directory,
not the mutable task tree.

For example:

```json
{
  "schemaVersion": 2,
  "name": "deliverable-check",
  "skill": "planning-and-task-breakdown",
  "cases": [{
    "id": "write-plan",
    "prompt": "Write plan.md with exclusive ownership for the approved tasks.",
    "assertions": [
      { "id": "artifact", "type": "fileContains", "path": "plan.md", "value": "Owner" }
    ],
    "humanReview": [
      { "id": "ownership", "question": "Are writes exclusive and integration gates assigned?" }
    ]
  }]
}
```

### Trusted setup and independent commands

A case may declare `"setup": { "path": "prepare.mjs", "timeoutMs": 5000 }`.
The runner executes that reviewed suite script separately for both variants,
before taking snapshots. A command assertion similarly names an oracle such
as `"path": "oracles/check.mjs"`. The Node script runs with the workspace as
its working directory and receives only this JSON on stdin:

```json
{ "protocolVersion": 1, "workspace": "/isolated/workspace" }
```

Setup must return `{ "ready": true }`; an oracle must return a boolean
`passed` field. Neither receives the variant, model response, or expected
assertions. These scripts use the supervised no-shell launcher, a reduced
environment, bounded output, and a default 10-second timeout, configurable
from 1 through 30,000 milliseconds. Cleanup uncertainty preserves the workspace.

Keep oracle scripts outside copied fixtures and use independent public behavior,
mutation sensitivity, or actual Git state rather than model-authored receipts.
Withholding them from requests is not hostile-code confinement: no OS sandbox
prevents a trusted adapter from accessing other paths.

Each per-skill suite includes a synthetic execution fixture or trusted setup.
Local controls exercise deliverables, read-only state, new typed APIs,
false-green tests, provenance, and shared Git staging. The typed API control
uses native TypeScript stripping and requires Node.js 22.6 or later.
These controls establish harness behavior, not model adherence or uplift.
Wayfinder's interrupted-effect fixture is not a demonstrated live adapter
recovery; real interrupted-effect trials remain pending.

### Contribution evidence

For contribution evidence, place a reviewed and sanitized result under a root
`evals/results/` path and reference its committed suite. The contribution
validator recomputes metrics and verifies the artifact's suite hash, candidate
complete skill-tree hash, declared rates, skill identity, and completed human
review. These checks establish integrity, not run authenticity. A human must
review how the evidence was produced, not just its JSON. For manual contributions,
follow the [maintainer review procedure](../CONTRIBUTING.md#manual-review-with-one-maintainer).
Hosted improvement automation must still meet its
[required protections](continuous-improvement-runbook.md#repository-prerequisites).

Declare `previous-release` only for a paired artifact with a distinct baseline
skill tree hash. The reviewer must confirm that hash against the selected
release. A `no-skill` comparison must not include a baseline skill hash.

## Designing Discriminating Comparisons

A paired comparison proves uplift only if it can fail. The first UI comparison
([provenance](provenance/ui-delivery.md)) tied or regressed for reasons that were
not skill behavior: a baseline that already passed, oracles that required an
undocumented representation, and a JSON-escaped reply format whose parse failure
fabricated a 40-point gain. Plan against those failures.

### Plan before spending

1. Preregister the candidate and previous-release skill trees, suites, models,
   the distinct task and repeat counts, request ceiling, primary outcome, and
   decision rule. Pick the deployment-relevant gate model and smallest
   worthwhile gain before seeing any development outcomes. Name critical
   regressions that veto a positive aggregate. Save the offline preflight
   output before the first request.
2. Split the cases. **Development** cases may be run, read, and used to revise
   the skill. **Final** cases are authored without any model output for that
   skill, by someone other than the development author, and run once per model
   on a frozen skill tree. A skill edit after a final run burns those cases.
3. Freeze the skill trees before anyone reads final-case answers. After any run,
   do not edit a prompt, fixture, oracle, threshold, or model list.
4. Integrate the latest target branch first. A `previous-release` baseline is the
   tree currently published on that branch, not an older tag.

### Make cases discriminating

- Give every case a realistic trap that a careful, unguided strong model could
  miss and that the skill's procedure prevents. A baseline that already passes
  every assertion cannot show uplift; report that tie instead of reshaping it.
- Include cases where the skill should act and similar cases where it should
  not. Keep known misses as regression guards; use independently authored
  capability tasks to assess improvement. A known-better synthetic control can
  validate the instrument, not demonstrate live skill uplift.
- Calibrate difficulty on development cases only. Never keep or drop a case
  because of how a model answered it, and never score cases that were selected
  from the same baseline run.
- State the output contract in the prompt: each path, field name, enum value,
  and representation an assertion inspects. No assertion may depend on a
  convention that only the skill documents.
- Grade decisions, scope, evidence honesty, coverage, and repairs in files, not
  length or style.

### Make oracles trustworthy

- Normalize equivalent representations: case, whitespace, quoting, `var(--x)`
  versus `--x`, ordering, and synonyms the prompt allows. Avoid exact-set
  equality and undocumented allowlists unless the prompt demands exactness.
- Ship controls with each case: at least two distinct valid answers that pass,
  one mutation per assertion that fails exactly that assertion, and a naive
  answer that fails. Probe validly formatted but incorrect answers, including
  missing, ambiguous, or unresolved references where applicable. These should
  score `passed: false`, not abort grading. Record the control manifest hash.
- Have someone other than the author try to write valid answers the oracle
  rejects, invalid answers it accepts, and prompt readings the author did not
  intend, and scan oracle code for forbidden capabilities. Fix findings before
  the freeze, never after a run.
- Prefer objective oracles. Use human review for subjective quality only, and ask
  about reasoning and actionability rather than re-checking oracle keys.

#### Replay controls before running an adapter

```bash
npm run --silent eval:preflight -- --suite suite.json --controls controls.json
```

The controls file uses `"schemaVersion": 1` and a `"cases"` object keyed by
every case ID in the suite. Each case lists controls with a unique `id`, a
`kind`, and `fails` (the exact assertion IDs expected to fail). Optional `text`
sets the reply; optional `files` maps portable workspace-relative paths to
UTF-8 file bodies. Both default to empty. For a `supported` assertion, a
negative control could look like:

```json
{
  "id": "unresolved-ref",
  "kind": "probe",
  "files": {"project/review.json": "{\"source\":\"unknown\",\"note\":\"verified\"}"},
  "fails": ["supported"]
}
```

Each case requires two distinct `valid` outputs with no failures, a `mutation`
that fails only each targeted assertion, and a `naive` output that fails at
least one assertion. Optional `probe` controls must fail their listed
assertions. Controls use the same fixture setup, isolated workspace, and
grader as normal evaluations, but no model adapter. Grader errors, unexpected
passes, and unexpected failures stop the preflight with the case and control ID.
This tests only the supplied examples; reviewers still judge whether the
alternatives and failure modes are meaningful. Only run suites with trusted
setup and grader code.

Pass the same `--controls controls.json` to `npm run eval` to make the check a
gate in the live invocation. Record suite, fixture, oracle, and control hashes
with the preregistration. `--controls` is optional for existing invocations
that do not have a control manifest.

### Lean staging and spend

Spend and wall time are part of the design. A staged evaluation stops at the first
stage that answers the question.

1. **Offline first.** Suite validation, control replay, a strict-boolean fuzz of
   every oracle with per-variant timing, and the replication tool's record check
   cost nothing. In [round 3](provenance/ui-delivery-round3.md) they found
   quadratic regexes and unbounded CSS matching in development suites before
   their first request, and the replication tool rejected the control records of
   all five final suites before any final request.
2. **Screen difficulty on the baseline arm.** Run only the no-skill arm of the
   development cases on the cheap model. As a rule of thumb, a baseline at or
   above about 0.95 leaves too little headroom to show uplift (harden the task or
   stop), and one at or below about 0.30 is probably out of reach (soften it).
   Round 3's cheap-model baselines were 88 to 100% for the four skills with a valid
   run, so its final suites were likely to tie.
3. **Gate on one cheap model.** Run the paired arms on the cheapest model whose
   development replies are format-valid. A run with any format-invalid reply is
   diagnostic only, so a model that slips on a skill (Haiku did in 5 of 12
   `ui-design-direction` attempts) cannot gate it cheaply. Do not add models for
   coverage.
4. **Strong model last, and only to confirm.** Run it for a gate winner whose
   strong-model baseline is below ceiling. In round 3 it averaged 5.5 to 18 credits
   per request against 0.6 to 2.3 on the cheap model, was 88% of development spend,
   and tied on three of five skills.
5. **Set the caps before the first request.** Record a credit cap and a wall-time
   cap, multiply measured per-request cost by planned requests, and stop for a
   decision when projected spend passes half of the cap. Count every probe and
   unverified attempt.
6. **Keep replies short and retain them in development.** Cost and latency scale
   with output tokens: replies of 8 to 10K output tokens (reasoning included) took
   41 to 64 s on the cheap model, and three-prototype replies took 3 to 5 minutes on
   the cheap model and 5 to 6.5 on the strong model. A per-request transport limit
   shorter than the slowest reply ends the run with no receipt. Persist replies in
   development runs so diagnosis can read them; the round-2 and round-3 runner keeps
   only digests.
7. **One review, one delta check.** Cap independent review at a full review plus a
   targeted re-check per suite, and use the checklist below so the first review is
   not the first time the defects are looked for.

### Review oracles before spending

Authors run this checklist against their own suite before asking for review. In
round 3 all ten first reviews were NO-GO. Most items below come from their Required
and Critical findings; the last two (invented names, cheap floors) were Optional.

- Accept every answer the prompt permits: equivalent representations, enum values,
  nullability, `var(--x)` chains, compound and attribute selectors, extra true
  findings. If the prompt does not define an enum or a rule, the oracle may not
  require it.
- Judge evidence by what it shows, not by a fixed list of ids, and test both
  directions: a legitimate alternative passes, an unrelated or uncited one fails.
- Fail fabricated and unsupported findings, unbacked rows, locators that match
  everything, Unicode look-alikes, copying the fixture, and a prompt example that
  is itself a passing answer.
- Do not score wording or substrings; judge structure and referential integrity.
- Evaluate CSS and HTML as an effective result (cascade, media queries, shorthand,
  entities), not by matching text.
- Return a strict boolean for every input and never throw. Bound regex and CSS work
  with a global budget that fails closed, and make every control and fuzz variant
  grade well under the command timeout (`timeoutMs` 30000): a grader timeout stops a
  run, and an incomplete run cannot resume.
- Write a record the replication tool accepts (per-control `observed` verdicts and
  `artifacts` hashes) and run the tool before review.
- Check invented names against real products, companies, and packages.
- Measure the cheap floors: a reply that does nothing, a timid but honest reply, and
  a keyword-stuffed reply. A floor near the pass line means the suite cannot
  discriminate.

### Keep the instrument honest

- Do not put code or JSON-escaped file bodies in a reply format that can fail for
  reasons unrelated to the skill. Use delimited blocks or real file edits. A
  malformed reply scores zero for that arm, makes the run diagnostic only, and
  cannot publish uplift. Permit one complete re-run solely for that reason and
  report both runs.
- Send identical prompts to both arms; only the skill tree differs. Verify one
  funded request per arm per case, stop on a transport, receipt, or grader
  failure, and never retry an uncertain billed attempt.
- Run every preregistered model and report every run, including ties,
  regressions, and failed attempts. Choose the gate model before the first
  request; never select it from results.

### Report the evidence at its real strength

- Give assertions improved and regressed per case, not only rates. Report
  candidate-only and baseline-only full-task passes and whether wins repeat on
  distinct tasks. A full-task pass here means all automated assertions passed;
  blind human review is separate.
- State the sample in distinct tasks and repeat trials. Repeats measure
  variation on the same task, not breadth. A tie is not proof of equivalence or
  non-regression beyond the observed sample.
- State what was not measured, such as browser rendering, device behavior, real
  file edits, native skill selection, or realized token savings.
- Prose-only skills often tie on strong models. Wins accepted in this
  repository also came from pinned deterministic helpers and resource bounds at
  equal correctness ([history](provenance/skill-proof-history.md)). A tie is a
  finding, not a reason to change the test or promote the skill.

```bash
npm run --silent eval:report -- --suite suite.json --result result.json
```

The report groups repeated tasks by prompt, fixture, setup, and the complete
assertion contract. It describes a completed paired artifact, not statistical
significance or promotion readiness. Check the experiment record for faults
the result schema does not record, such as a runner's format voids. Keep
stopped or invalid runs in that record; do not turn them into missing or
zero-valued task outcomes.
See [the UI comparison history](provenance/ui-delivery.md#frozen-finals) for a
12-trial example with only four distinct tasks per skill. For background, see
[Anthropic's agent-eval guidance](https://www.anthropic.com/research/demystifying-evals-for-ai-agents),
[EvalPlus](https://arxiv.org/abs/2305.01210), and
[research on holdout reuse](https://proceedings.neurips.cc/paper/2015/hash/bad5f33780c42f2588878a9d07405083-Abstract.html).

## Adapter Protocol

The runner starts a new adapter process for every case and variant. It sends one
JSON object on standard input:

```json
{
  "protocolVersion": 1,
  "caseId": "fresh-command-evidence",
  "prompt": "Evaluation prompt",
  "variant": "candidate",
  "skillPath": "/isolated/workspace/.candidate-skill",
  "skillContent": "Complete SKILL.md content or null for a no-skill baseline"
}
```

Skill-enabled runs receive their arm's complete skill tree at the stable
`.candidate-skill` path in their isolated workspace. A no-skill baseline has
`skillPath: null` and receives no tree. Version comparisons record
`baselineSkillSha256` separately from the candidate's `skillSha256`. Resolve
bundled resources from `skillPath` rather than assuming a repository checkout.

The adapter writes one JSON object to standard output:

```json
{
  "text": "Model response",
  "inputTokens": 100,
  "outputTokens": 40
}
```

Diagnostic text belongs on standard error. A nonzero exit code, timeout, invalid
JSON, or invalid metric fails the run. The runner suppresses adapter stdout and
stderr in failure messages and does not invoke a shell.

Adapters receive only a small operating-system environment allowlist by default.
Opt into each required credential or configuration variable explicitly:

```bash
npm run eval -- \
  --suite evals/evals.json \
  --adapter /absolute/path/to/model-adapter \
  --adapter-id <stable-adapter-id> \
  --model <exact-model-version> \
  --adapter-env MODEL_API_KEY \
  --out tmp/evaluations/result.json
```

Treat every named variable as disclosed to the adapter process. Assertion
evidence never stores matched output text. Regular expressions execute in a
terminable worker with a separate grading deadline.

## Commands

Validate the committed suite without model execution:

```bash
npm run eval:validate
```

Exercise the complete runner with the deterministic test adapter:

```bash
npm run eval:smoke
```

The smoke adapter proves process isolation, grading, metrics, and artifact
generation. Its uplift is synthetic and must not be used as promotion evidence.

Run a real adapter and write the result under the ignored `tmp/` directory:

```bash
npm run eval -- \
  --suite evals/evals.json \
  --adapter /absolute/path/to/model-adapter \
  --adapter-id <stable-adapter-id> \
  --model <exact-model-version> \
  --out tmp/evaluations/result.json
```

Repeat `--adapter-arg` for adapter arguments and use `--timeout-ms` to change the
two-minute per-execution default. Independently review pending human questions
and compare the candidate against the no-skill or previous-release baseline
before claiming uplift.

## Routing Evaluations

The routing suite at `evals/routing.json` keeps training and validation prompts
separate and repeats each prompt three times. It measures activation rate,
precision, recall, collisions, duration, tokens, and catalog-wide confusion.
The fixture suite gives every active skill positive and near-miss coverage,
including the `code-review`/`security-review` and
`requirements-and-spec-writing`/`planning-and-task-breakdown` boundaries.

The routing adapter receives `protocolVersion`, `caseId`, `prompt`, `trial`, and
the catalog's skill names and descriptions. It returns `selectedSkills`,
`inputTokens`, and `outputTokens`. Expected and excluded routes are never sent
to the adapter.

Routing adapters use the same environment isolation. Repeat `--adapter-env` only
for variables the adapter must receive.

Exercise the routing pipeline with deterministic keyword selection:

```bash
npm run routing:smoke
```

Run a real routing adapter with:

```bash
npm run routing -- \
  --suite evals/routing.json \
  --adapter /absolute/path/to/routing-adapter \
  --adapter-id <stable-adapter-id> \
  --model <exact-model-version> \
  --out tmp/evaluations/routing.json
```

Runs without an approved policy leave `thresholds` as `null`. After repeated
real-model baselines, create a policy conforming to
`schemas/routing-thresholds.schema.json`. It binds the suite and source-result
hashes, measurement date, trial count, adapter and model identity, measured
rates, and held-out recall, overall precision, and collision limits. Enforce it
with:

```bash
npm run routing -- \
  --suite evals/routing.json \
  --adapter /absolute/path/to/routing-adapter \
  --adapter-id <stable-adapter-id> \
  --model <exact-model-version> \
  --threshold-policy <measured-policy.json> \
  --out tmp/evaluations/routing.json
```

The command rejects mismatched provenance and exits nonzero when measured
results miss the policy. The synthetic adapter cannot justify or establish
promotion thresholds.

## Pack Composition Evaluations

Each active workflow pack has a versioned suite under `evals/packs/`. Suites
bind registry v5, exact pack and member versions,
ordered handoffs, and a reviewed adapter entrypoint and launch policy. Cases
include training and held-out validation prompts, positive requests for every
member and handoff, adjacent near misses, and out-of-pack negatives.

```bash
npm run pack:validate
npm run pack:smoke
npm run pack:validate -- --result tmp/pack-evaluations/feature-delivery.json
```

Those commands are explicitly structural precommit checks. Their artifacts
carry no source commit and set `provenance.valid` to `false`. Once the suite is
committed, use:

```bash
npm run pack:validate:provenance -- --source-commit "$GITHUB_SHA"
npm run pack:smoke:provenance -- --source-commit "$GITHUB_SHA"
```

Provenance mode obtains the commit externally; suites do not embed a commit.
The commit must be `HEAD`, or an ancestor accepted only with
`--allow-ancestor`. Registry bytes, suite path and bytes, and every member blob
must exist and match exactly at that commit.

The adapter sees only the exact pack catalog. Expected routes, excluded routes,
case type, and handoff labels are omitted. Results reject out-of-pack routes and
record repeated-trial validation precision, recall, collisions, confusion, and
handoff coverage without retaining prompts, raw model output, stderr,
environment values, or secrets.

The final status is derived from trial evidence. `pass` requires every trial to
select exactly its expected routes and avoid every excluded route. Negative-case
activation is the fraction of trials selecting any pack member; a correct
negative selects none. Any incorrect trial produces `fail` and a nonzero runner
exit. Artifact validation recomputes the status.

Context accounting separates deterministic measurements from adapter claims:

* member count;
* serialized discovery metadata UTF-8 bytes;
* combined member `SKILL.md` UTF-8 bytes;
* on-demand resource UTF-8 bytes; and
* adapter-reported input tokens.

The suite and result also bind a deterministic complete member-tree digest over
sorted repository-relative paths and the SHA-256 of every member `SKILL.md` and
declared resource. Same-length content substitution therefore invalidates the
artifact. Adapter execution uses the shared runtime-smoke safe-launch contract,
isolated home/config/cache/temp directories, bounded output and time, and
process-group cleanup with workspace preservation when cleanup is unverifiable.

The public smoke uses `tests/fixtures/pack-adapter.mjs`. Every artifact labels
itself fixture evidence with `vendorHostExecuted: false` and
`promotionEligible: false`. Thresholds are `null`; real hosted runs and
composition promotion thresholds require follow-up baseline evidence.