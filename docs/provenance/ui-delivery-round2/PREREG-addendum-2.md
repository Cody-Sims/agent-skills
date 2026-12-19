# Round-2 preregistration addendum 2: replicated finals and symmetric voiding

Written after the development outcomes, including baseline-versus-candidate
results from two haiku dev passes, had been seen, and before any final-phase
request. The changes below reduce sampling noise and format artifacts. They do
not select skills or cases by outcome.

## Evidence that motivated the change

- Two independent haiku dev passes of the same suites gave different baselines:
  browser verification 73.3% then 100%, ui-design-review 100% then (candidate)
  73.3%, ui-design-system 88.9% then 100% for the baseline. One reply per arm per
  case is a weak measurement.
- In 96 haiku dev attempts, 3 replies placed a file block indented inside the text
  block (baseline 2 of 48, candidate 1 of 48). The parser accepted them as
  text-only replies, so every assertion of that case scored zero for one arm. Each
  such slip moved a result by 4 assertions (browser +4 in one pass, review -4 in
  the other) and is a format artifact, not skill behavior.

## Instrument changes (frozen before the first final request)

1. **Runner v2.1** adds prompt wording on file-block placement, classifies a
   nonce-bearing marker in the wrong position as `embedded-block-marker`, and adds
   `--void-invalid-pairs`: when either arm's reply for a case is format-invalid,
   both arms are scored as empty replies for that case, so a slip cannot create or
   hide a difference. A run is publishable unless more than 25% of cases are
   voided or a voided case carries a human-review question (diagnostic-only; one
   complete re-run permitted solely for that reason, both reported). The option is
   required for the final phase and sealed in every preregistration and in the
   instrument freeze.
2. **Replicated finals.** Every final case runs as three independent copies (the
   original id, `-t2`, `-t3`) with identical prompt, fixture and assertions, so each
   skill has 12 cases per arm. Human-review questions stay on the first replicate
   only (12 questions in total). Suites are the derived `-x3` bundles listed in
   `suites-r2/final-x3/manifest.json`.
3. The skill trees are the committed trees at 821f909; no edit follows.

## Decision rule (unchanged in kind, stated for the replicated instrument)

- **Gate model:** claude-haiku-5.5. A skill is proven on the gate only if, on a
  publishable run, the candidate pass rate over all 12 cases (voided pairs count as
  zero for both arms) exceeds the baseline pass rate. The baseline is no skill for
  new skills, the tree published on main at 2c2e51d for `browser-ui-verification`
  and `ui-prototype-exploration`.
- **Strong model:** gpt-6.1-sol runs only for skills that pass the gate, on the
  identical instrument. A skill is proven overall only if its candidate rate is not
  below its baseline rate on a publishable strong-model run. A strong-model
  regression excludes the skill from the pull request's evidence set; a strong-model
  run that cannot be made publishable after the permitted re-run leaves the skill
  unproven.
- **Reporting beyond the rate:** assertions improved and regressed over retained
  pairs, voided pairs, and case-level win/loss/tie counts across the 12 cases with
  an exact two-sided sign test. These describe strength; they do not change the
  rule.
- Budget ceilings: at most 216 haiku requests and 216 gpt-6.1-sol requests, plus any
  permitted re-runs, reported in full.
- Models used in development (mai-code-2-flash, gpt-6-luna) are not run on the
  finals. Their development results are reported as informational.

## Known limits

Text-only replies, single model instance per tier, no browser, device, or engine
execution, no native skill selection, and skill text is supplied inline rather than
loaded progressively.
