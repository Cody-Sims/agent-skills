# UI delivery: Round 3 (long-form tasks) record

Round 3 tried to measure five UI skills on long, realistic design and delivery
tasks, because the round-2 comparisons were short single-reply tasks that mostly
tied at ceiling. It was **stopped by the maintainer after the development phase**
on time and cost grounds. No final-phase request was made, no skill was edited,
promoted, or re-approved, and nothing here is measured uplift. SHA-256 values bind
bytes; they do not confer approval. Retained artifacts are outside this repository.

See [round 2](ui-delivery-round2.md) for the instrument and
[the routing baseline](ui-delivery-routing-baseline.md) for the description-level
measurement. The preregistration documents are in `ui-delivery-round3/`.

## What was built

- Five skills: `ui-implementation-standards`, `ui-design-direction`,
  `ui-prototype-exploration`, `browser-ui-verification`, `game-ui-verification`.
  Development: three long-form cases each (15). Finals: four cases each (20,
  derived to three replicates), authored and independently reviewed, **not run**.
- The same text-only paired instrument as round 2 (one funded request per arm per
  case, no model-visible tools, oracles are data-only Node programs). Reply
  files, evidence bundles, and engine captures are text; browser, device, and
  engine execution are not tested. Live agentic runs stay disabled because the
  runner has no hard request broker or verified tool isolation.
- The protocol required development authors, final authors, and reviewers to be
  different workers, reviewers to make no model calls, final authors not to read
  development suites for their skill, development outputs, or diagnoses, and skill
  editors not to read final suites before a freeze. No skill was edited.
- Runner **v2.2**: v2.1g with one line changed, the transport's per-request limit
  from 120,000 to 900,000 ms (composite `runnerSha256` `de579c93…`, from
  `0c252d57…`); the other production modules are byte-identical.

## Development results (calibration only)

Assertion pass rates, baseline (no skill) → candidate (published tree), three
cases per skill, one sample per arm.

| Skill | `claude-haiku-5.5` | `gpt-6.1-sol` |
|---|---|---|
| `game-ui-verification` | 92.0% → 100.0% (+4 / −0) | 98.0% → 98.0% |
| `ui-prototype-exploration` | 88.2% → 96.1% (+6 / −2) | 90.2% → 96.1% (+3 / −0) |
| `ui-implementation-standards` | 88.9% → 90.7% (+2 / −1) | 98.1% → 98.1% |
| `browser-ui-verification` | 100.0% → 100.0% | 97.8% → 100.0% (+1 / −0) |
| `ui-design-direction` | no valid run: format-invalid twice | 95.5% → 95.5% |

- Baselines were near ceiling (88 to 100% on the cheap model where a valid run
  exists, 90 to 98% on the strong model), so final suites would likely have tied.
  The long-form tasks were not as hard as targeted.
- Haiku's two `ui-design-direction` runs were format-invalid in 5 of 12 attempts
  (all the reserved-marker slip `embedded-block-marker`) against 0 of the other 54
  development attempts, including the strong model's 6 on the same skill, so that
  skill has no valid cheap-model result.
- Each run is one sample of three cases. None of this shows uplift or harm.

## Diagnoses

All four diagnosed skills came out **no edit** (game, prototype, implementation,
and browser by rule), and direction had no valid cheap-model run and no sol
differences. No regression had an identifiable mechanism, differences were
single-reply noise, and the real-session gaps concern activation and delegation,
not skill body text. The runner retains only SHA-256 digests of replies, even in
development, so classification used per-assertion outcomes and mechanism replays of
hand-built replies through the sealed oracles, not reply text.

## Independent review of the suites

Every one of the ten first reviews (five development, five final) returned
**NO-GO**, before any model run. The common defects were oracles that rejected valid
answers (wording or substring checks, enums and types the prompt never defined,
rules stated only in the skill, hard-coded evidence-id allowlists, CSS checks that
ignored the cascade), accepted cheap invalid answers (fabricated findings, copying
the fixture, a prompt example that was itself a passing answer), exposed the grader
to slow inputs (quadratic regexes, an unbounded CSS matcher), or carried records the
replication tool could not verify. On the implementation and direction development
suites a reviewer's own valid replies were rejected 27 of 81 times (33%) and 12 of 58
invalid replies were accepted; after fixes both counts were 0 on the re-run sets.

- All five development suites passed a delta review before any request.
- Final suites: game, implementation, and direction reached GO; prototype and browser
  reached GO with one clarification and a global CSS step budget (so the grader
  fails closed instead of stalling past its timeout) requested but **not applied**
  when work stopped.
- The 3× replication tool rejected all five final suites on record format until the
  authors added per-control `observed` verdicts and `artifacts` hashes.

## Incident: transport timeout

Both prototype development runs failed on their first request, on both models, with
no usage receipt: the transport's 120 s limit killed the CLI while it was still
generating three HTML prototypes. The runs ended `incomplete` and were not resumed.
They were moved aside unmodified, the runner was revised to v2.2 (above), and the
runs were repeated under fresh seals. Spend for the two attempts is unknown and is
not counted as verified: at most one request per model may have been billed, in
part. That first request was the same case and arm that later completed at 2.57
(Haiku) and 24.08 (Sol) credits, which bounds the uncertain amount at about 27
credits in total. An estimate made at the time (about 1.3 and 7 credits) used the
rates of other skills and understated it.

## Spend and effort

| Item | Requests | Credits |
|---|---:|---:|
| Development, `claude-haiku-5.5` | 36 | 38.69 |
| Development, `gpt-6.1-sol` | 30 | 275.62 |
| Envelope probes (both models) | 2 | 1.10 |

Average credits per request, by run: Haiku 0.6 to 2.3, Sol 5.5 to 18.4. Single
replies ranged from 0.4 to 3.9 (Haiku) and 4.4 to 29 (Sol), and the three-prototype
replies cost the most. The strong model was 88% of development spend while adding
no discrimination on three of five skills, because it sat at ceiling. Across the
whole follow-up (repair, routing baseline, round 3) verified funded runs and probes
totalled about 355 credits of the 2,500 authorized, plus the unverified amount
above. About nine and a half hours of wall time passed between the funding
authorization and this closeout, waiting included.

## What was not done

No final plan, freeze, addendum, or request; no strong-model finals; the
prototype and browser hardening above; no skill edit, promotion, or approval. The
reviewed suites and the tooling are retained in the bundle below.

## If resumed (lean path)

1. Do not re-run development. Install the reviewed final suites, apply the
   prototype and browser hardening, generate the 3× replicas, and screen
   difficulty first (below).
2. Gate on the cheap model only. Estimated from development at four times the
   development cost: `game-ui-verification` about 30 credits, `ui-prototype-exploration`
   about 54, `ui-implementation-standards` about 23. Skip `browser-ui-verification`
   (baseline 100%) and `ui-design-direction` (cheap-model format failures) until
   their tasks are hardened or their output shortened.
3. Run the strong model only for a gate winner, and only if its development baseline
   was below ceiling: about 170, 440, and 210 credits respectively.

## Lessons

Folded into [Lean staging and spend](../evaluations.md#lean-staging-and-spend) and
[Review oracles before spending](../evaluations.md#review-oracles-before-spending).

## Records

| Artifact | SHA-256 |
|---|---|
| `ui-delivery-round3/PROTOCOL.md` (copy; local paths generalized) | `4d6e5abc08dd3593696981c67079e5a478bf1152e4e322127da2a22328c4c09e` |
| `ui-delivery-round3/PREREG-dev-and-gate.md` (copy; local paths generalized) | `48b7873ea7f97dc1de68695129c807b89bdf2660b237a62f766674604f8dee72` |
| Authorized development plan, `plan-r2.json` | `bda00d5999efbed323c5cb5334cdd10c0c82ba161f207eb2f23d7bf430d9d778` |
| Development summary, `summary-dev-r3.json` | `c9d35b789b5301caf2fc39aa9d9218d359abb1416ba0ee4e33d6c2ee2a78cb2d` |
| Runner v2.2 composite `runnerSha256` | `de579c937e029bd39bffb7610f2447cb8985a56e934e90b155cb95fc93c496ef` |
| Runner v2.1g composite (round 2 and 3 game runs) | `0c252d5791cc203a104f321027e0da465196ca3f11ced9dc674ba9eedcaf02e2` |
| Evaluator `scripts/lib` tree (commit `339424f`) | `93572fb3dbb7e5f7af07e078162ab8e8e9a0da42982288c8244752f17931c759` |
| Retained bundle: suites, charters, authoring logs, review and diagnosis reports, run records, routing tooling (4,957 files) | `6d4a089ff132630912fb0793dd7bdb0b8c915f09c1288f1b39ee293672f3c567` |

The preregistration copies are verbatim except that absolute local paths were
replaced by placeholders. The preregistration's opening statement that no funded
request had been made describes when it was first written; its instrument section
and suite review log were appended before each suite's first request, and its
sentence calling the incident spend an uncertain upper bound is superseded by the
incident section above. It refers to `PROTOCOL-r3.md`, the retained original of
`PROTOCOL.md` here.
