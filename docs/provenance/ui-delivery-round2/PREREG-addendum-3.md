# Round-2 preregistration addendum 3: separate repair experiment for `skill-eval-design`

Recorded 2026-12-19, **before any request of this experiment**. It is a new
experiment (layout B), not a retry, resumption, or rescore of the interrupted
final in addenda 2 and 2b. It changes no skill tree, case, prompt, fixture
text, assertion, model, replicate count, void threshold, or decision rule.
It records why the oracle bytes differ, what was checked, and what stays
unproven.

## The interrupted final (reported, not hidden)

- Run: `claude-haiku-5.5` / `skill-eval-design`, layout A, stage `repo-grading`
  at case `sed-01`; status `incomplete`.
- Error: `Independent oracle must return a boolean passed field.`
- Funded provider requests: 2 (one per arm), verified usage 537,645,500 nano-AIU
  (0.5376 credits). No result, score, or per-arm outcome was recorded. Reply
  bytes were not retained, so which arm and which assertion tripped is unknown.
  Offline diagnosis (`audit-r2/final-failure-sed/diagnosis.json`, SHA-256
  `d0c20c8d6133559f09424714a7e4107fe1f9db52a83fe714832ddad4b4751d2c`) found
  the cause in the suite's shared oracle, not in a model.
- The record in layout A stays `incomplete`. This experiment adds evidence; it
  does not replace or edit it.

## The defect and the repair

`oracles/typed-review.mjs` resolved a cited locator with `reference()`, which
returns `null` for an unresolved, unrecognised, or non-unique locator.
`supports()` used `refs?.some(...)`, so `null` propagated as `undefined`
through the issue-grade conjunction; `passed` became `undefined`, JSON dropped
it, and the repository grader rejected the missing boolean. Sixteen issue
oracles (48 replicated command references) shared the path.

The repair is two expressions: `supports()` now ends with `?? false`, and the
issue-grade return is wrapped as `(...) === true`. The suite is renamed
`skill-eval-design-final-oracle-fix` (`-x3` when replicated) in
`release-evals.json` and `oracle-validation.json`, which is regenerated.
Sixty-four negative controls are added (16 issue routes by four unresolved
shapes: missing, unrecognised, non-unique, unrelated), expecting `passed: false`
with no crash and no missing field. Every other byte is identical: 3 files
changed, 64 added, 0 removed; fixtures, prompts, case IDs, assertion
IDs, types and counts, `outputs.json`, `design-notes.md`, and the other 21
oracle files are unchanged.

The repair was written and reviewed **without any model reply or score for
this suite**. It was chosen from the static diagnosis of the oracle code and
synthetic probes only.

## Instrument and evidence

| Item | Value |
|---|---|
| Runner v2.1g composite `runnerSha256` | `0c252d5791cc203a104f321027e0da465196ca3f11ced9dc674ba9eedcaf02e2` (production bytes identical to layout A; only evidence and launch tooling paths differ) |
| Evaluator (`scripts/lib` tree) | `88b16d32edc06892b0bc0f4e40a214631fdcab10125fd608f66c4a72c8bbec02` (identical to the tree frozen in layout A) |
| Candidate skill tree `skills/skill-eval-design` | `79881b82d8560dd75f6eb9ffd3651af997bc28c903dcf9f2c40fd60704acaa38` (identical to layout A and to repository `main`) |
| Baseline | no skill (`previousSkillSha256: null`) |
| Replicated raw suite (`-x3`, 12 cases, 72 assertions) | `6a834aa8ccf383290f721cded22801115b09e10eeb1f16da91caa00ca125a4d7` |
| Replicated oracle tree | `d35ec883e118323a70af330ab73357fadfc09e319f7bca95f920c5ac0eecaf0a` |
| Replicated manifest | `fe4f8ec2a42484541ef4c9fb8f4c7dfea4c9115b37876fef16eb8e8befab1a8d` |
| Original single raw suite (frozen in A) | `f3c3a628cc9f8493fdac6be65d15fdbff9a21613784ceb573bfba19bd1317692` |
| Repaired single raw suite | `caf9935596f1039863e2f04f2ac2784748d7e9e927d2f6252d9830e82e5f31ae` |
| Repaired single `oracle-validation.json` | `9beca72d685644a3341a82295bf4f9649fc15d8b8f43174eae8505ce976f57a5` |
| Authorized plan `plan-r2.json` | `969e10138c7864e19d4f03963e74ebb3ea1fdf2d91a017f400411e0f801ef8ba` |
| Repair report / record | `bc4cbbf8b3f0176f085f0de1e3f72fc399ddf9e5c960fa021e0b7141e5b2f560` / `101ca84a347fe7dde1cf90cba9238184e741b7f1447a92c765294a538ff9001a` |
| Independent review | `57bb0770cc0a9f396ecbd2b90d27a2d4f473c268fadec4ab6553fb7a3e3ae7ee` (verdict GO, no Critical finding) |

Independent review, by a reviewer who did not write the repair or the tooling
and who was never shown model output: footprint 34/34; static audit of all 22
oracle modules 15/15; semantic risk 23/23; differential run on 5,894 reports
through the real grader adapter (58,940 invocations), 11,788 in process, and a
200,000-report sweep, with 0 violations and every former non-boolean verdict
(2,537 on the exact path) now `false`; 12 mutants, 8 killed, 3 provably
equivalent, 1 control gap (O2 below); replay of 108 single and 324 replicated
controls and a byte-identical recomputation of `oracle-validation.json`;
capability scan 12/12 with no new capability; replication 16/16.

The evaluator checkout's `HEAD` moved from `3ebc7c2` to `ee428af` (a docs-only
commit touching `CHANGELOG.md`, `docs/workflow-packs.md`, and one provenance
page) after the review started. The freeze binds the `scripts/lib` tree and the
candidate skill tree, both unchanged, not the commit.

## Experiment

- Phase: final only. Models: `claude-haiku-5.5` (gate) and `gpt-6.1-sol`
  (strong, run only if the gate passes), as fixed by addendum 1.
- 12 case-runs per arm (4 cases times 3 replicates), 24 requests per model,
  one funded request per arm per case; symmetric pair voiding, a 25% void
  threshold, and one complete re-run solely for a format-invalid run, with
  every run reported. No human review (the suite has no questions).
- Decision rule unchanged from addendum 2: proven on the gate only if the
  candidate pass rate over all 12 case-runs (voided pairs count as zero for both
  arms) exceeds the baseline rate on a publishable run; proven overall only if
  the candidate rate is not below baseline on a publishable `gpt-6.1-sol` run.
  Report assertions improved and regressed, voided pairs, and case-level
  win/loss/tie counts with an exact two-sided sign test.
- A tie, regression, or invalid run is a finding. It leaves the skill under
  its maintainer exception; no prompt, fixture, oracle, threshold, or model list
  changes after the first request.
- Credits: this experiment is covered by the maintainer's 2026-12-19
  authorization (up to 2,500 total credits for new funded runs). Estimated at
  well under 110 credits including a permitted re-run per model.

## Disclosures and known limits

1. **Post-failure repair.** The oracle was revised after a funded run failed.
   No score or reply was seen by the repairer, the reviewer, or the coordinator
   (the historical replies were never retained), but the repair is not
   blind to the existence of the failure.
2. **Unresolved locators now score `false`, not void (review R1).** A cited
   locator that does not resolve, or resolves ambiguously, makes that
   assertion fail instead of aborting the run. The original oracle already
   returned `false` for the disposition check on 64 of 64 of the new negative
   controls, so the repair adds no new strictness; it changes the consequence
   from a void run to a scored failure. Plausible prompt-adjacent shapes still
   resolve to nothing: a bare code symbol (for example `citationFound`), a record
   ID then field without a filename (for example `R-87.result`), and a
   qualified ID that repeats in its file (`receipts.json#POLL-5`). The
   reviewer enumerated 1,575 citations: every qualified in-scope shape
   resolves; the unresolved prompt-adjacent forms are 260 `ID.field` forms inside
   issue scopes, 3 bare code symbols, and two ambiguous strings. They affect
   both arms alike. How often real replies use them is unknown. Widening the
   resolver would be a new oracle revision and is not done here.
3. **Suite tooling (O1).** The suite's own `controls/validate.mjs` and
   `controls/regenerate.mjs` hard-code the original 11 controls per case and
   reject the repaired bundle. `oracle-validation.json` was produced by
   out-of-bundle tooling and reproduced byte-for-byte by the reviewer.
4. **Control gap (O2).** No control tests a `minor` severity on a purchase
   issue; replacing the severity gate with "any severity" survives all 108 and
   324 replays although it changes 755 of 358,940 generated verdicts. The
   oracle itself rejects it. The gap pre-dates the repair and is left open
   rather than reopening the sealed controls.
5. **Host load (O3).** All 20 command assertions use `timeoutMs: 5000`. On a
   host with load 100 to 200 on eight cores the reviewer saw 2 transient grader
   errors in 58,940 invocations. A grader failure after paid capture stops a run
   and an incomplete run cannot resume, so runs are launched sequentially and
   a failure is reported as incomplete, not retried.
6. **Calibration.** The round-2 development passes of this skill were format
   invalid or blocked pending human review, so no usable development baseline
   exists for the gate or strong model. The final suite's difficulty is
   uncalibrated and a 100% to 100% tie is possible.
7. The gate-model choice remains the one disclosed in addendum 1.
8. Text-only replies, one model instance per tier, one sample per arm per
   replicate, skill text supplied inline; the skill is a meta-skill for
   authoring evaluations, so a pass here shows it helps on these synthetic
   authoring tasks, not that its suites discriminate in general.
