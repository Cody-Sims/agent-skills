# UI delivery: held-out routing baseline

Descriptive measurement of whether the descriptions of the eight UI skills route
correctly when an agent sees the whole catalog. It supports the
[routing and delegation analysis](ui-delivery-routing-analysis.md): that analysis
found missed phases and unnamed skills in worker briefs, and this measurement
checks the other suspect, the descriptions themselves. SHA-256 values bind
bytes; they do not confer approval. Artifacts below are retained outside this
repository.

## Method

- **Proxy.** A cost-metered adapter shows one model every catalog skill (name
  and description only; 43 skills at repository commit `3ebc7c2`) plus one user
  request, and asks which skills it would load before acting (zero to four, one
  JSON object). Transport is the official Copilot CLI in text mode with no
  model-visible tools and a pinned binary (version 1.0.129). Three trials per
  case at default sampling. The evaluator's `scripts/run-routing-evaluations.mjs`
  scores selections against `expected` as sets: a selected skill that is not
  expected is a false positive and a collision; `excluded` is recorded but not
  scored. Adapter id `copilot-cli-routing-proxy-v1`.
- **Cases.** 78 validation cases for the eight skills: 30 existing and 48 new
  (six per skill: three natural positives in different registers, two near
  misses that belong to a neighbouring skill, and one phase-handoff or
  delegation case). The new cases carry the id prefix `r3-` (the third
  evaluation round's held-out additions). They are invented; their authors saw
  only the themes from the session analysis, never its text, and no real
  project, company, person, URL, or credential appears. They are now in each
  skill's `routing.json`. Each run also carried one training-split anchor case
  that the runner's schema requires; anchors are excluded from every figure
  below.
- **Model.** `claude-haiku-5.5` only. A one-request probe of the same prompt cost
  2.21 credits on `claude-sonnet-5.5` against 0.11 on Haiku, so stronger models
  were not run.
- **Runs.** Eight shards of 30 to 33 calls, run four at a time, so a transient
  failure could lose one shard rather than the whole run. All eight completed;
  per-case counts are additive and were summed. Every run passed the run
  checker (result schema, suite hash, one spend line per trial, same model in
  log and result).

## Result

258 calls (234 scored trials), **0 format-invalid replies**, 29.31 credits.
Overall precision 0.836, recall 0.938, collision rate 0.154.

| Skill | Recall | Precision | Expected / selected trials |
|---|---:|---:|---:|
| `ui-design-system` | 1.000 | 1.000 | 18 / 18 |
| `ui-design-direction` | 1.000 | 1.000 | 33 / 33 |
| `browser-ui-verification` | 1.000 | 0.848 | 39 / 46 |
| `game-ui-verification` | 1.000 | 0.833 | 30 / 36 |
| `game-ui-design` | 0.933 | 0.903 | 30 / 31 |
| `ui-design-review` | 0.889 | 0.960 | 27 / 25 |
| `ui-implementation-standards` | 0.815 | 0.786 | 27 / 28 |
| `ui-prototype-exploration` | 0.815 | 1.000 | 27 / 22 |

| Case kind | Trials | Recall | Precision | Collision rate |
|---|---:|---:|---:|---:|
| New near miss | 48 | 1.000 | 1.000 | 0.000 |
| New positive | 72 | 0.960 | 0.911 | 0.097 |
| Existing positive | 54 | 0.907 | 0.754 | 0.241 |
| Existing near miss or negative | 36 | 0.917 | 0.825 | 0.194 |
| New handoff | 24 | 0.852 | 0.622 | 0.375 |

Seven cases were missed in at least one trial. Their pattern:

- A small localized layout fix drew no skill in 3 of 3 trials: an agent can
  reasonably judge that a small fix needs none, so this is under-routing only
  if a skill is wanted for every UI change.
- Critique of supplied gameplay captures went to the game runtime verifier in
  3 of 3 trials instead of the design review.
- Implementing an approved prototype in production, and writing the brief for
  that hand-off, went to implementation plus browser verification rather than
  to prototype exploration.
- "Specify the focus and back paths for a not-yet-built screen" went to
  `requirements-and-spec-writing` in 2 of 3 trials.
- A phone-sign-in repair followed by verification chose
  `systematic-debugging` beside browser verification, missing implementation in
  2 of 3 trials.
- Non-UI neighbours (`systematic-debugging`, `codebase-exploration`,
  `requirements-and-spec-writing`) account for most other collisions.

## Reading

Most misses are defensible alternatives that the one-set `expected` label
cannot express, so precision understates the model and recall is the safer
figure. Near-miss routing was clean, so the descriptions' "not for" boundaries
work. The weakest areas are hand-offs and the review-versus-runtime-verifier
pair. **No description was edited from this evidence.** A single model, one
proxy prompt, and several ambiguous labels do not justify a change that would
discard the evidence and approvals bound to a skill's tree. The set is held out:
do not tune a description against it, and treat any later description edit as
making these results no longer held out for that edit.

## Limits

- Metadata-level selection only: no tools, no multi-turn, no skill bodies, no
  worker propagation. The delegation cases measure the coordinator's first
  selection, not whether workers receive a skill.
- The catalog block approximates the real runtime's wording and order; the
  output grammar is stricter than a tool call. Compare descriptions and models
  under this prompt; do not read the figures as absolute routing accuracy.
- One model and three trials per case. Stronger models were not measured.
- Labels are one reviewer's judgment; cases flagged as ambiguity probes in the
  authoring notes behave as designed when they collide.

## Records

| Artifact | SHA-256 |
|---|---|
| Validation suite (78 cases plus one anchor) | `835f9493b9640d4ec8b3bcdbe32482a35a302b3b2ab49958a052834965d64b44` |
| Training suite (reference, not run) | `46007629059aa5fe6923c787c9968aa5410f7b89467d08ca4e439cd775beb88b` |
| Adapter, `routing-adapter.mjs` (prompt version `v1`) | `9a32a62d9c192ff19e7ab38c195e347988866329674d89862ff2cfc8dfaf9b5a` |
| Pinned CLI binary | `cb3ed7c1687351480be40134599f4802a7b3823e1a9e594747ce7a383a269b06` |
| Digest list of the 16 shard result and spend files | `608546415498d5be795a1c782e70469d5ef00a2865389ae9831bd5edfd1cf652` |
| Aggregate, `aggregate-claude-haiku-5.5.json` | `b39fd4a205bd63bb55aa8947b2f61bcc1c88c2b696c1d9a8181e2cccf90be474` |

Costs: 29.3117 credits for the 258 calls; two one-request cost probes (0.1116
Haiku, 2.2149 Sonnet) are outside that total.
