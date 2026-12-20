# Round-3 preregistration: long-form development phase, gate-model rule, and spending

Recorded 2026-12-19, **before any round-3 skill-comparison request**. No funded
request has been made for round 3. Narrative companion to the per-run seals,
which bind exact suite, skill-tree, runner, and evaluator hashes.

## Why a round 3

Round 2 used short single-reply tasks. On the strong model most suites were a
100% to 100% tie; four skills tied or regressed; none exercised long, realistic
delivery work. Round 3 keeps the frozen text-mode instrument (runner v2.1g, no
model-visible tools, one funded request per arm per case, byte-identical
production modules) and raises task length, difficulty, and realism, building
traps from failures seen in the maintainer's recent sessions
(`PROTOCOL-r3.md`, "Real failure modes"). It does not enable live agentic
runs: the runner's own record keeps them disabled until a hard request broker
and verified tool isolation exist.

## Scope

Five skills: `ui-implementation-standards`, `ui-design-direction`,
`ui-prototype-exploration`, `browser-ui-verification`, `game-ui-verification`.
`ui-design-system`, `game-ui-design`, `ui-design-review` and
`skill-eval-design` are out of scope (the first three met the round-2 rule;
`skill-eval-design` has its own preregistered experiment).

Published candidate trees at repository commit `3ebc7c2` (`sha256Tree`):

| Skill | Tree |
|---|---|
| `ui-implementation-standards` | `d6f329a41fa4868ec9df59637d20571f45116d389e7060198c69a682c344348d` |
| `ui-design-direction` | `9cce763270226bb865c0f7aa37bf2f3e08ec5cd212cf90674a58c0422229b315` |
| `ui-prototype-exploration` | `96522ccbed46ea0c80395f9fb847362bdbe62c3a437484f78334378e2c7b0a93` |
| `browser-ui-verification` | `24e5d24980c637652e573120a38d8ce345058044d423f33b86a651ca145290a4` |
| `game-ui-verification` | `6133e1a726f852401d154a1a564f9faa89123d4207e581b491eb52edb75775ed` |

## Development phase

- **Suites.** Three long-form cases per skill, 15 in total, written by three
  authors and reviewed by fresh reviewers (no model calls) before any request.
  Each carries strict-boolean oracles, valid and mutation controls, unresolved-
  locator negative controls, a generated fuzz run, and a replay through the
  repository grader.
- **Arms.** Baseline: no skill. Candidate: the published tree above, supplied
  inline as in round 2. `previousSkillSha256` is `null` for all five.
- **Models.** `claude-haiku-5.5` and `gpt-6.1-sol`. One request per arm per
  case per model, ceiling six requests per suite per model, 60 in total. Text
  mode only. Each model passes a one-request envelope probe first; probes are
  outside the dev budget and reported. `claude-sonnet-5.5` is excluded on
  cost: a measured one-request probe of the same 10.4K-token routing prompt
  cost 2.21 credits on `claude-sonnet-5.5` against 0.11 on `claude-haiku-5.5`
  (20 times), and a stronger gate would sit closer to ceiling, not further
  from it.
- **Policy.** The runner's non-void dev policy, no freeze (as round 2). A run
  with any format-invalid reply is diagnostic; one complete re-run is permitted
  solely for that reason; both are reported.
- **Purpose.** Calibrate difficulty, diagnose behavior, and decide generalizable
  skill edits. Dev results support nothing else and are not promotion evidence.

## Gate and strong model (fixed in advance; no selection rule is needed)

Written without sight of any round-3 output.

1. The gate is `claude-haiku-5.5`: the cheapest model that round 2 found
   eligible (1.9% format-invalid development attempts against 14.8% for the two
   cheaper models) and the model round 2 already used for its gate. The strong
   model is `gpt-6.1-sol`. Neither choice depends on a round-3 result.
2. Development baseline rates on both models are **calibration disclosures**, not
   selection inputs. If the pooled development baseline on the gate is above
   0.85 for a skill, the report says its tasks did not discriminate on the gate;
   that skill's finals still run, because the finals are separately authored and
   blind to development, and a tie at ceiling is then reported as a tie.
3. `gpt-6.1-sol` runs on a final suite only if the gate run for that skill
   qualified, exactly as round 2.

## Instrument and suite review status

- Runner **v2.2**, composite `runnerSha256`
  `de579c937e029bd39bffb7610f2447cb8985a56e934e90b155cb95fc93c496ef`: v2.1g
  (`0c252d5791cc203a104f321027e0da465196ca3f11ced9dc674ba9eedcaf02e2`) with **one
  line changed**, the transport's per-request limit `TIMEOUT_MS` in
  `copilot-cli.mjs` raised from 120,000 to 900,000 ms; the other twelve production
  modules and `summarize-r2.mjs` are byte-identical to layouts A and B (verified by
  hash), and 69 of 69 runner tests and all 6 kernel canary denials pass. Why: both
  models timed out on their first `ui-prototype-exploration` development request
  (three-prototype replies) at the old 120 s limit with no verified receipt, so
  both runs ended `incomplete`; the records are kept unmodified in
  `incident-r2/` and the spend is reported as an uncertain upper bound. The two
  completed `game-ui-verification` development runs (haiku, sol) ran under v2.1g
  because the limit did not bind. Evidence and launch tooling differ from A only
  in paths, labels (`dev-c`, `final-c`), the added spend reporter, and replicate
  generation for any skills present.
- Evaluator: repository checkout at commit `339424f`; `scripts/lib` tree
  `93572fb3dbb7e5f7af07e078162ab8e8e9a0da42982288c8244752f17931c759`. It differs
  from the tree frozen in layouts A and B (`88b16d32…`) only by two modules added
  by an unrelated merged change (`evaluation-controls.mjs`,
  `evaluation-report.mjs`); the grader core `evaluations.mjs` is unchanged.
- Authorized plan `plan-r2.json` (development grants only):
  `bda00d5999efbed323c5cb5334cdd10c0c82ba161f207eb2f23d7bf430d9d778`.
- Every oracle command uses `timeoutMs: 30000` (the evaluator maximum).
- **Suite review log** (appended before the first request on each suite; each
  suite is installed byte-for-byte after its review). Every development suite
  returned NO-GO on its first independent review (false negatives from
  wording checks, undefined enums, rules stated only in a skill, and capture
  allowlists; a few accepted invalid answers); the authors fixed them and the
  same reviewers re-reviewed the changes.

| Suite | First review | Delta review |
|---|---|---|
| `game-ui-verification-r3-dev` | NO-GO (0 Critical, 4 Required) | GO 2026-12-19 (0 Critical, 0 Required, 8 Optional) |
| `browser-ui-verification-round-three-dev` | NO-GO (2 Critical, 3 Required) | GO 2026-12-19 (0 Critical, 0 Required, 5 Optional) |
| `ui-prototype-exploration-round-three-dev` | NO-GO (0 Critical, 6 Required) | GO 2026-12-19 (0 Critical, 0 Required, 7 Optional) |
| `ui-implementation-standards-dev-round-3` | NO-GO (0 Critical, 5 Required) | GO 2026-12-19 (0 Critical, 0 Required, 8 Optional) |
| `ui-design-direction-dev-round-3` | NO-GO (0 Critical, 5 Required) | NO-GO (1 Required: order scope-limited vs evolve); fixed; targeted re-check GO 2026-12-20 (0 Critical, 0 Required, 2 Optional) |

## Skill edits between development and finals

- Edit a skill only when (a) its development diagnosis shows a candidate
  regression or a missed procedure step on the gate or strong model, or (b) the
  independent session analysis recorded a concrete gap that skill is meant to
  cover. Otherwise leave the tree unchanged so existing approvals stay valid.
- Edits are generalizable procedure text, never case-specific. Editors never
  read a final suite. Edited trees are frozen and hashed before any final run.
  A change to any description or body changes the tree hash and discards the
  evidence and approvals bound to the old tree.

## Finals (details follow in an addendum written before the first final request)

Four independently authored cases per skill, derived to three replicates (12
case-runs per arm); sealed; baseline no skill; the gate model first, then
`gpt-6.1-sol` only for skills that pass the gate; the round-2 decision rule
(addendum 2): proven only if the candidate rate exceeds the baseline rate on a
publishable gate run with voided pairs counting as zero for both arms, and is
not below baseline on a publishable strong-model run. A tie, regression, or
invalid run is a finding and leaves the skill where it is.

## Spending

- **Authorization.** The maintainer, 2026-12-19: "You can do longer runs for
  longer ui design tasks with up to 2500 total credit spend." The coordinator
  treats 2,500 as a ceiling across all new funded runs (round 3, the
  `skill-eval-design` repair, and routing measurements), not as a target, and
  does not count the 202.72 credits spent before this authorization.
- **Ledger.** Every funded batch is recorded from the runner's verified
  nano-AIU usage receipts (`tools-r2/spend.mjs`), including probes, incomplete
  runs, and reruns. Coordinator-side model use is not included.
- **Guards.** Before each launch: projected spend plus recorded spend must stay
  at or below 2,000 credits, otherwise the coordinator asks the maintainer.
  Runs are sequential (concurrency 1) and the host one-minute load at launch is
  recorded, because a grader timeout stops a run and an incomplete run cannot
  resume. Oracle timeouts are 15 to 20 seconds in these suites (round 2 used 5).
- **Reservations (estimates, not caps on the rule).** Measured per-request
  costs: haiku about 0.33 credits and sol about 1.5 credits on round-2-sized
  prompts. Long-form prompts are larger, so the working estimates are
  development about 130, finals about 550 (sol runs only for gate-passers),
  `skill-eval-design` repair about 60 (8.03 spent on its gate run), routing
  measurement about 30.

## Known limits

Replies are text only: no images, browser, device, or engine execution. Skill
text is supplied inline, so native selection and progressive disclosure are not
tested. One model instance per tier and one sample per arm per replicate.
Cases are synthetic. Pooled dev rates over 15 cases are noisy; they calibrate,
they do not prove. Delegation propagation is tested only as a written plan
(worker briefs), not as real parallel workers.
