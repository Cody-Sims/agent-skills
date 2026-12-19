# UI delivery: `skill-eval-design` repair experiment

Record of the separate preregistered experiment that followed the interrupted
`skill-eval-design` final. It is a new experiment, not a retry. See
[addendum 3](ui-delivery-round2/PREREG-addendum-3.md) for the preregistration
and [the paired comparison history](ui-delivery.md#paired-comparison-history)
for round 2. SHA-256 values bind bytes; they do not confer approval. Paths below
identify retained artifacts outside this repository.

## Outcome

The repaired oracle ran to completion and the gate **tied**. On
`claude-haiku-5.5`, the candidate and the no-skill baseline each passed 38 of
72 assertions (52.78%), with 8 assertions improved and 8 regressed, no voided
pair, and a valid format. By the preregistered rule the skill is not proven and
`gpt-6.1-sol` was not run. `skill-eval-design` stays experimental under its
maintainer safety exception; this result is not measured uplift.

| Gate model | Baseline → candidate | + / − | W/L/T | Sign p | Voids | Requests | Credits | Result |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| `claude-haiku-5.5` | 38/72 (52.78%) → 38/72 (52.78%) | 8 / 8 | 5/3/4 | 0.7266 | 0 | 24 | 8.0282835 | Tie |
| `gpt-6.1-sol` | not run (gate did not qualify) | — | — | — | — | — | — | — |

W/L/T counts the 12 retained case-runs (4 cases times 3 replicates) by net
assertions; the two-sided sign test uses the 8 non-tied pairs. The baseline
rate sat inside the discriminating band, so this is not a ceiling artifact.
Improvements appear in six case-runs and regressions in four, so the net zero is
not one case offsetting another. The result describes this synthetic text-only
suite on one model instance and one sample per arm; it does not show the skill
never helps.

## What changed from the interrupted final

The original frozen oracle, `typed-review.mjs`, returned `undefined` for an
unresolved locator, so the repository grader rejected the missing boolean after
two funded requests (0.5376 credits). Two expressions were fixed
(`?? false`, `=== true`), the suite was renamed, 64 negative controls were
added, and `oracle-validation.json` was regenerated; all other bytes are
identical. No skill tree, prompt, fixture, assertion, model, replicate count,
void threshold, or decision rule changed. The runner, evaluator
(`scripts/lib`) and candidate skill tree are byte-identical to the interrupted
final's.

An independent reviewer who never saw model output returned GO with no
Critical finding: footprint 34/34, static audit 15/15, semantic risk 23/23,
a differential on 5,894 reports through the real grader (58,940 invocations)
and a 200,000-report sweep with 0 violations, 12 mutants (8 killed, 3
provably equivalent, 1 control gap), 108 single and 324 replicated control
replays, a byte-identical recomputation of `oracle-validation.json`, and no new
capability. Its two Required items were disclosures, recorded in the
preregistration: unresolved locators now score `false` instead of aborting
(a measurement limit shared by both arms), and the evaluator checkout's `HEAD`
moved by a docs-only commit while the grader tree stayed identical.

## Limits

- Unresolved or ambiguous locators score `false`; plausible shapes such as a
  bare code symbol or a record ID without a filename still resolve to nothing.
- No control pins the severity gate for purchase issues (a known gap that
  pre-dates the repair); the suite's own `controls/validate.mjs` rejects the
  repaired bundle, so validation came from out-of-bundle tooling.
- Round-2 development passes of this skill were format-invalid or blocked, so
  difficulty had no usable development baseline.
- Text-only replies, skill text supplied inline, one gate model, one sample per
  arm per replicate. Any edit to the skill would burn these finals and need a
  new preregistered cycle.

## Records

| Artifact | SHA-256 |
|---|---|
| Preregistration, `round2/PREREG-addendum-3.md` (copy in this repository) | `56ab750bdf756bf27c774b9087bc30f64f7770436d81f2cec7ea031656a81c47` |
| Authorized plan, `plan-r2.json` | `969e10138c7864e19d4f03963e74ebb3ea1fdf2d91a017f400411e0f801ef8ba` |
| Freeze manifest, `frozen-r2.json` | `578af63d055d25aed381bbddee4df50e5047e42ac36914ca8cf654c43713dd31` |
| Runner v2.1g composite (`runnerSha256`, unchanged) | `0c252d5791cc203a104f321027e0da465196ca3f11ced9dc674ba9eedcaf02e2` |
| Evaluator `scripts/lib` tree (unchanged) | `88b16d32edc06892b0bc0f4e40a214631fdcab10125fd608f66c4a72c8bbec02` |
| Candidate skill tree (unchanged) | `79881b82d8560dd75f6eb9ffd3651af997bc28c903dcf9f2c40fd60704acaa38` |
| Replicated suite (`-x3`) raw bytes | `6a834aa8ccf383290f721cded22801115b09e10eeb1f16da91caa00ca125a4d7` |
| Replicated manifest | `fe4f8ec2a42484541ef4c9fb8f4c7dfea4c9115b37876fef16eb8e8befab1a8d` |
| Haiku seal, `skill-eval-design.check.json` | `7f22e8efdf8a342b1369d538e9f019ae08667dc83a291168e327ac36e8d279b7` |
| Haiku batch seal | `3e4c760de04fe030eca91d997987b1535d8f087f81b830018ebe6b5124eef3b8` |
| Haiku `run.json` | `2851940af17caad5988739799e66606bb136ce5869000b0a6316055641855890` |
| Summary, `summary-final-b.json` | `89adffa92454aeab590bf1df80b574645cc586f341e592c4233afb56ae0dbf6d` |
| Repair report / record | `bc4cbbf8b3f0176f085f0de1e3f72fc399ddf9e5c960fa021e0b7141e5b2f560` / `101ca84a347fe7dde1cf90cba9238184e741b7f1447a92c765294a538ff9001a` |
| Independent review | `57bb0770cc0a9f396ecbd2b90d27a2d4f473c268fadec4ab6553fb7a3e3ae7ee` |
| Interrupted-final diagnosis | `d0c20c8d6133559f09424714a7e4107fe1f9db52a83fe714832ddad4b4751d2c` |

Costs: 8.0282835 credits for the 24 gate requests, plus one envelope probe of
0.044854 credits outside the budget; the interrupted final's 0.5376455 credits
are reported separately in the round-2 totals.
