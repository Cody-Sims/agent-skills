# Round-2 matched-comparison protocol (binding for every worker)

Goal: honest, discriminating, reproducible paired evidence. Round 1 (32 live
requests) produced four ties, two regressions and one run invalidated by a
JSON-escaping artifact. The diagnoses show the causes were ceilings, brittle or
undocumented oracle expectations and a fragile output format, not proven skill
failure. Fix the instrument. Never tune a score, oracle or threshold after a run.

## Splits and sealing

- **dev**: 3 cases per skill. May be run, inspected, diagnosed and used to
  refine skills.
- **final**: 4 cases per skill. Sealed. Authored without any model output for
  that skill, by a worker that did not author its dev suite. Run once per
  preregistered model on a frozen skill tree. Any later skill edit burns them.
- Skill editors never read final suites before the freeze. Final authors never
  read dev outputs, diagnoses or any skill edit made after authoring began.
- Never select or drop cases because of how a model answered them.

## Case design

1. **Trap.** Every case holds at least one realistic trap a careful but
   unguided strong model could plausibly miss, and the skill's stated procedure
   must plausibly prevent that miss. Describe it only in `design-notes.md`.
2. **Explicit contract.** The prompt states every output path, key name, enum
   value and representation that any assertion inspects (for example bare
   custom-property names versus `var(--x)`). No assertion may depend on a
   convention only the skill documents. No undocumented allowlist and no exact
   set equality unless the prompt demands exactness.
3. **Realism.** Phrase it as a user would. No skill vocabulary hints. Keep prompt
   plus fixture text at or below roughly 12 KB, large enough that a model must
   read rather than skim.
4. **What to measure.** Decisions, scope, evidence honesty, coverage, claim
   discipline and repairs in output files. Not prose style or length.
5. **Human review.** Prefer objective oracles. Add at most one question per
   case, only for genuinely subjective quality, about reasoning or
   actionability, never about re-checking oracle keys.

## Oracles

- Independent Node oracles, deterministic, data-only. Allowed imports:
  `node:fs` (read only), `node:path`, `node:assert`. No `child_process`,
  network, writes, dynamic import, `eval`, or paths outside the workspace.
- Normalize equivalent representations: case, whitespace, quote style,
  `var(--x)` versus `--x`, ordering, and enumerated synonyms the prompt allows.
- `controls/` per case: at least two distinct **valid** alternatives that pass
  every assertion, one mutation per assertion that fails exactly that assertion,
  and a naive "restate the task" answer that fails at least one assertion. Run
  them through the repository grader and record hashes and outcomes in
  `oracle-validation.json`.
- Oracles must not reward or punish length, order or style the prompt did not
  require.

## Review before freeze

A fresh reviewer, with no model calls, tries to (a) write valid answers the
oracle rejects, (b) write invalid answers it accepts, (c) find prompt
ambiguity, and (d) statically scan oracle code for forbidden capabilities.
Fixes happen before the freeze, never after any model run.

## Layout (under the session `files/ui-comparison/`)

```text
suites-r2/{dev,final}/<skill>/
  release-evals.json  outputs.json  oracles/  fixtures/
  controls/  oracle-validation.json  design-notes.md
```

Suite schema version 2, result schema version 3, `outputs.json` allowlists, and
the existing runner conventions are unchanged. Authoring makes no live model
calls and edits nothing outside your owned paths.

## Failure-mode catalogue (from the maintainer's real sessions)

- Reports "fixed" after a point check instead of sweeping every instance of the
  pattern; leaves a seen defect unfixed or unreported.
- Design sources of truth are missing or scattered (palettes, breakpoints, type
  scale); tokens drift.
- No screenshot or state comparison; stale captures reused as current evidence.
- Comprehension and information-architecture problems ("what is this?") are
  caught by no automated check.
- Prototypes explore too few structurally different options and drift from
  production.
- Games: input-device switching and glyphs, safe areas, ten-foot legibility,
  controller focus order, localization expansion, reconnect and multi-seat
  states, accessibility options, simulated evidence presented as physical.

## Run rules

- Matched prompts for both arms; only the staged skill tree differs.
- Exactly one funded provider request per arm per case. A transport, receipt or
  grader failure stops the run. Never retry an uncertain billed attempt.
- A run containing any format-invalid reply is diagnostic only. One complete
  re-run is permitted solely for that reason; both runs are reported.
- Models, case counts and decision rules are preregistered before the first
  request. Every run on every model is reported.
- Report assertion counts improved and regressed, not just rates. A single
  sample per arm is weak evidence; say so.
