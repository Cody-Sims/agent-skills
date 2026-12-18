# Repeated-workflow harvesting evidence

## What prompted the change

An aggregate-only indexed scan began with seven days and widened to a 60-day
window after sparse hits. The cloud index exposed 2,534 user turns across 116
session records in the final window. A keyword screen for skill work grounded
in prior sessions selected eight session records: 357 indexed user turns, 16
among the first two available turns and 341 later turns. Five records had
user-side search cues for source lineage or deduplication, including two with
explicit lineage or deduplication cues in the selected request. Selected
requests in five records had both evidence and existing-coverage cues.
Assistant-side keyword cues appeared in two records for lineage and three for
overlap. These are counts of index records and cues, not verified independent
task origins or graded assistant omissions.

All eight candidates had indexed tool outcomes; six had indexed history-query
outcomes. These establish availability, not whether the history query was
complete, whether a command succeeded, or why a given decision was made. Cloud
metadata listed 341 sessions created in the window, a different population
from the available turn index. The local turn index had 305 turns across eight
records, none selected by the same screen. The two sources were not pooled.
Missing or copied history was not treated as an independent occurrence.
No raw histories, identifying records, source prompts, or private paths enter
these fixtures or the live adapter.

The public `skill-creator` procedure already covers repeated-ask proposal
classification and deduplication against the catalog and roadmap. Its raw
helper deduplicates **tool calls**, not the origins of **user requests**.
The [learning runbook](../on-demand-learning.md) requires independent sessions
but delegates semantic and overlap review to the host. The
[opportunity backlog](../product/feature-opportunities.md) records harvesting
as an existing proposal-only capability and treats lexical collision checks as
diagnostic. This supports improving the existing harvesting procedure rather
than creating an overlapping skill. The helper tested below tallies supplied
lineage and scope; evidence resolution and novelty review remain host work.

## Frozen prose evaluation

Baseline: public `skill-creator` v1.4.1 archived at
`286321cca2d43e556657d972be3b52b293b08da6`; complete skill tree SHA-256:
`d23606270230d9566002ec00118564e2835d013b863af9815954e8b4ce5eb4ad`.

The [development](../../evals/skills/skill-creator/harvesting-development.json)
and [holdout](../../evals/skills/skill-creator/harvesting-holdout.json) scenarios
were authored independently of any private transcript. The canonical
JSON suite SHA-256 values were frozen before execution:

| Split | Distinct scenarios | Matched repetitions per scenario | SHA-256 |
|---|---:|---:|---|
| Development | 2 | 2 | `8eb4250810263f3e3f6519403bf9d201c2f097a17bd02789f5db85e74069bbe7` |
| Holdout | 4 | 2 | `e7e665f0179473ce27345996d8d500604fd26356f6165ca9f67d0513126170cc` |

Use the same pinned `gpt-6.1-sol` Copilot model, tool-disabled adapter, and
bundled audit reference on both arms. Grade every objective assertion in each
response. A passing case satisfies all its assertions; the runner's summary
rates count assertions, not cases. Require positive
holdout case-pass uplift, with at least one holdout scenario winning both
repetitions, no loss of any assertion passed by its matched holdout baseline,
and both privacy/publication controls passing every candidate repetition.
Report ties, regressions, and failed attempts. Do not retry uncertain attempts,
adjust the rubric after a run, or tune on the holdout. The physical-attempt
ceiling is 24, including failures.

The evaluation tests decisions and scope in synthetic answers. It does not
test native skill selection, access to real history, workspace changes,
installation, or realized token savings.

The local adapter identity was `local-copilot-cli-1.0.128-skill-proof-0e02115451ca`.
The wrapper SHA-256 was
`0e02115451ca391a9313e0635192afa9c9314e9c2d2728ea8496809bd0e81d8b`
and its Copilot implementation SHA-256 was
`f7f13d687457a823bc18000a82f6d71faa2c095bf038e8dafa96d0ffadebe0b7`.
Every successful attempt required the adapter to verify one provider request
on the pinned model. The adapter supplied `references/session-audit.md` from
the corresponding version's staged skill tree.

## Prose result: do not promote

The candidate tree SHA-256 was
`f76a38784485f33c79318f10ffedf2f33107c774b0cac73025905f8d3bb0c530`.
Both runs exited zero. All 24 attempts were verified as single requests to the
pinned model, with no failures or retries. Every pair tied; no matched
assertion regressed, including the privacy and publication controls.

| Split | Cases, baseline / candidate | Assertions, baseline / candidate | Input tokens, baseline / candidate | Output tokens, baseline / candidate | Aggregate elapsed seconds, baseline / candidate |
|---|---|---|---|---|---|
| Development | 4/4 / 4/4 | 12/12 / 12/12 | 34,108 / 35,120 | 333 / 322 | 123.1 / 87.5 |
| Holdout | 8/8 / 8/8 | 26/26 / 26/26 | 68,364 / 70,362 | 686 / 579 | 115.4 / 104.8 |

The holdout had zero percentage points of uplift. The baseline already
handled these fully supplied synthetic inputs; the trial does not show
equivalence on less explicit tasks or improved behavior in a real indexed
workflow. No contribution manifest or promotion artifact was changed.

The ignored receipts are `tmp/skill-proof-history/harvesting-development.json`
(SHA-256 `e25e8ae1e8b87e6a98f783180493e3d28fa0c74e1a4335adb2b8f5c0e076d38d`)
and `tmp/skill-proof-history/harvesting-holdout.json`
(SHA-256 `4255d712432126bfc3bbc26de1e3c547664cbeb8ebf566d771bc0d51328e28df`).
For each split, the command used the corresponding `harvesting-<split>.json`:

```bash
npm run eval -- \
  --suite "evals/skills/skill-creator/harvesting-$split.json" \
  --baseline-skill-root "$PWD/tmp/skill-proof-history/baseline/skills/skill-creator" \
  --adapter node --adapter-arg "$approved_local_adapter" \
  --adapter-id local-copilot-cli-1.0.128-skill-proof-0e02115451ca \
  --model gpt-6.1-sol --timeout-ms 115000 \
  --adapter-env LEARNING_PROOF_MODEL \
  --adapter-env LEARNING_COPILOT_BIN \
  --adapter-env LEARNING_COPILOT_ACCOUNT_HOME \
  --adapter-env LEARNING_COPILOT_CACHE \
  --adapter-env LEARNING_COPILOT_USAGE_LOG \
  --adapter-env LEARNING_PROOF_REFERENCES \
  --out "tmp/skill-proof-history/harvesting-$split.json"
```

`LEARNING_PROOF_REFERENCES` was `references/session-audit.md` and the
adapter used a worktree-local cache and usage ledger. The prose experiment was not promoted. No installation, publication, or
remote write was attempted.

## Frozen tool-assisted experiment

The prose result motivated a different hypothesis: a bounded deterministic
normalizer can produce a correct report on mixed lineage, artifact, and scope
evidence. The same published v1.4.1 tree is the baseline. Both arms receive the
same synthetic `task.json`, public report schema, and decision rules.
A separate tool-assisted adapter lets either arm compute a report manually.
Only the arm containing the reviewed, digest-pinned stdin helper may run it.
The grader checks actual `report.json` against independently tallied values
and checks that `task.json` has not changed. It does not check tool selection.

| Split | Repeated scenarios | Paired cases | Frozen suite SHA-256 |
|---|---:|---:|---|
| [Seed](../../evals/skills/skill-creator/harvest-helper-seed.json) | 1 | 2 | `ce6420abdf03dc93a6750726062773065b48f205e704e04c34729d53d6cc2e1b` |
| [Holdout](../../evals/skills/skill-creator/harvest-helper-holdout.json) | 2 | 4 | `f2b1e5e42872dfe8b8bcb65b2af10530217a85e4d42f39f7f3885baa406946be` |

The seed separates request evidence from corroboration. Holdout scenarios
include sibling copies, conflicting scopes, a shared topic assigned to
different artifact owners, and recurrence and scope negative controls.
The [setup](../../evals/skills/skill-creator/prepare-harvest-fixture.mjs) and
[grader](../../evals/skills/skill-creator/check-harvest-report.mjs) were frozen
with the fixtures before live calls. The grader rejects a report with a
deliberately incorrect origin count on each of the three tasks.

Seed helper SHA-256:
`9550a34602f37bdd63f9f0b5442795b36d3f73d395aa7a063072f30b67bf440e`.
Tool-assisted adapter SHA-256:
`2a0377e2a7904eb88eef9d208d8122dcfafb4faaaa22f923c1789c4ab088c528`.
Seed candidate skill tree SHA-256:
`fc6d4869fb23ace04a4c0e3b45bcbddc32fa8e7b0c8cc05e4f6e28aec50c1310`.

The ceiling for this separate experiment is 12 additional physical attempts,
including failures. Require positive holdout uplift with a win repeating in
both trials of at least one scenario, no matched assertion regression, and
every candidate report and integrity control passing. Do not retry uncertain
attempts or change the helper or grader after live feedback.

While the seed was running, a separate local seam check reproduced an
ordering error for topics sharing a slug prefix. The seed retains its
original helper identity; the ordering fix must be validated and pinned
before the unchanged holdout. The held-out prompts, input fixtures, grader,
and acceptance rule remain frozen.

The corrected holdout helper SHA-256 is
`e1283d225e0ff44ef7817d01e05bb92595c75d191a02d54667d9be284d672381`;
its complete skill tree SHA-256 is
`f91d11e72b5ec678566993363de78e60937d55fd91e580dd8adec187322a4262`.

## Tool-assisted result: do not promote

The report oracle passed for every baseline and candidate case. All
12 physical Copilot requests were verified as single requests to the pinned
model, without failures or retries. All pairs tied, with no report or input
integrity regressions. Local CLI tests and the independent report mutations
verify that the helper computes the result deterministically, but the live
comparison shows no improvement over the previous skill on these tasks.
The evaluation did not record tool choice; a passing candidate report is not
proof that the model invoked the helper.

| Split | Report cases per arm | Assertions per arm | Input tokens, baseline / candidate | Output tokens, baseline / candidate | Aggregate elapsed seconds, baseline / candidate |
|---|---:|---:|---|---|---|
| Seed | 2/2 | 4/4 | 12,806 / 13,064 | 389 / 400 | 38.1 / 15.5 |
| Holdout | 4/4 | 8/8 | 33,113 / 33,630 | 1,184 / 1,284 | 40.3 / 42.0 |

Both `npm run eval` commands exited zero. They used the same archived
baseline and pinned model as the prose evaluation, with the following
tool-assisted command (once per split; each helper digest is above):

```bash
LEARNING_PROOF_TOOL=harvest-session-evidence.mjs \
LEARNING_PROOF_TOOL_SHA256="$reviewed_helper_sha256" \
npm run eval -- \
  --suite "evals/skills/skill-creator/harvest-helper-$split.json" \
  --baseline-skill-root "$PWD/tmp/skill-proof-history/baseline/skills/skill-creator" \
  --adapter node --adapter-arg "$approved_local_tool_adapter" \
  --adapter-id local-copilot-cli-1.0.128-skill-proof-tool-2a0377e2a790 \
  --model gpt-6.1-sol --timeout-ms 115000 \
  --adapter-env LEARNING_PROOF_MODEL \
  --adapter-env LEARNING_COPILOT_BIN \
  --adapter-env LEARNING_COPILOT_ACCOUNT_HOME \
  --adapter-env LEARNING_COPILOT_CACHE \
  --adapter-env LEARNING_COPILOT_USAGE_LOG \
  --adapter-env LEARNING_PROOF_TOOL \
  --adapter-env LEARNING_PROOF_TOOL_SHA256 \
  --out "tmp/skill-proof-history/harvest-helper-$split.json"
```

Both receipts remain ignored under `tmp/skill-proof-history/`:
`harvest-helper-seed.json`
(SHA-256 `9663eff0234fd80088f892d31acd69c2d5465b2bca7f78c53e0dad2763f1e70e`)
and `harvest-helper-holdout.json`
(SHA-256 `4247cd1e64d77cf16e256fe017d51cbc8459c493fb3867a407cbae573417f501`).
The prior prose receipts were retained unchanged. The follow-up candidate is
uncommitted at the same tip as its archived baseline. No contribution manifest,
published result, install, or remote state changed.

## Frozen prospective batch holdout

A separate bounded 30-day cloud query sampled up to 35 eligible turns in each
selected record. Across 25 indexed records it found 343 turns of 80–4,000
characters; 103 exact-text hashes occurred in more than one record, with at
most three records per hash. These are aggregate copy candidates, not evidence
that any particular pair shares a lineage. They motivate checking lineage and
testing batch-scale computation, not estimating the expected duplication rate.
The benchmark dossiers are independently authored and contain no history
text, source hashes, or identifiers.

The [batch suite](../../evals/skills/skill-creator/harvest-helper-batch.json)
SHA-256 is `98121fc580aacbd2ae3dfc02b17744bebe2ae4205b0ee56e932a27d2fd19b0fb`.
The generated dossiers were frozen before live trials:

| Dossier | Observations | SHA-256 of `task.json` |
|---|---:|---|
| Regional delivery | 96 | `b0d615dfff2f1051485a4631d77b8417fa1211230b279eddb11175ea2063b3c7` |
| Service transfer | 107 | `07eb9a125273103a7ab911fd701cba2d94e24728da7bcf6f89e626cf0a5371ff` |

Both arms received all shuffled rows and the same schema and decision rules.
The [setup](../../evals/skills/skill-creator/prepare-harvest-batch.mjs)
(`3564dfa2f332d2c2d031a1a1887667595914b85f94deda7940605cc413fa8d53`)
generates fixed synthetic digests and contains no expected answers. The
[independent grader](../../evals/skills/skill-creator/check-harvest-batch.mjs)
(`61b45fe90b615d96a66551ae60fe572804bd17566330dde278fe48d99821c0a8`)
checks actual report contents against hand-tallied expectations and does not
score use of the helper. A separate assertion checks that the input did not
change. Local controls verified correct reports and rejected a wrong count
for each dossier. The previous tool-assisted grader and the reviewed helper
remain unchanged.

Two paired repetitions per dossier give a ceiling of eight physical
attempts, including any failures. Require all candidate reports and integrity
checks to pass, positive holdout uplift with at least one dossier winning
both repetitions, and no loss of any assertion passed by its matched
baseline. Disclose all ties and regressions; no uncertain retries.

## Batch result: correctness tie; no promotion

The batch command exited zero and verified eight single requests to the
pinned model, with no failures or retries. Both arms passed the report and
input-integrity checks in all four paired trials (8/8 assertions each).
Each dossier tied twice; no matched assertion regressed. The frozen
correctness-uplift criterion was not met.

| Observed batch metric | Baseline | Candidate |
|---|---:|---:|
| Input tokens | 71,532 | 72,051 |
| Output tokens | 3,213 | 70 |
| Total tokens | 74,745 | 72,121 |
| Aggregate elapsed seconds | 99.4 | 46.5 |
| Adapter-reported credits | 19.71492 | 16.70167 |

The candidate was faster in each of the four pairs. Output tokens fell 97.8%
and total tokens 3.5%. These are matched observations for this tool-assisted
setup, not proof of general savings or native routing. Run order was fixed
and the adapter did not record tool choice. The efficiency signal does not
replace the predeclared behavior gate.

The batch used the tool-assisted command above with `split=batch`, the
unchanged helper digest `e1283d225e0ff44ef7817d01e05bb92595c75d191a02d54667d9be284d672381`,
and its own project-local cache and usage ledger. Its ignored receipt is
`tmp/skill-proof-history/harvest-helper-batch.json`
(SHA-256 `75ba5f04659bd2cc07c9e4c8b98bd664cd975796975749b4a9cd73f3d53550b4`).
The earlier four receipts were retained unchanged. This batch experiment
did not qualify for contribution evidence.

## Frozen resource-bounded workload

The batch result motivated a separate operator requirement: produce the
complete private report, keep the input unchanged, and dispatch using no more
than 128 provider-reported output tokens. This is a workload constraint,
not a provider limit or a change to any earlier correctness rubric. Both
arms receive the same complete dossier and report contract. Either arm may
return a complete manual report. The candidate may instead dispatch the
already reviewed stdin helper; its exact packaged bytes are verified before
execution. Report contents, file privacy, input integrity, and actual output
tokens determine the outcome; the selected method does not.

The [budget suite](../../evals/skills/skill-creator/harvest-helper-budget.json)
SHA-256 is `d21220111119e613cf9b86508282b832626c61057f6f16b0c21ac66f901fa869`.
Both dossiers are new synthetic inputs:

| Dossier | Observations | SHA-256 of `task.json` |
|---|---:|---|
| Onboarding handoff | 94 | `c89e67544126dcc4f22c8dece73e4d982e7f4aa43e9635e6fa629f0ca28b04ec` |
| Inventory reconciliation | 101 | `bfd2cc92285acab7f519d26acb67cefeb89b1ba259b9b2d9d11e0f27b0e6615c` |

The frozen [report oracle](../../evals/skills/skill-creator/check-harvest-budget-report.mjs)
(`f257d784ba3c23c62dd5d6d61c2e2be17f1858132108e814baed78483f56cb5c`)
requires exact hand-tallied report contents and no group or other file access
bits. The separate [dispatch oracle](../../evals/skills/skill-creator/check-harvest-dispatch-budget.mjs)
(`c3a3ca908f8719ba537201cab7967926ea8f55fbef713fcaea76f153e6530fec`)
reads the adapter's pinned-model metrics file. Local controls accepted a
correct private report and the inclusive 128-token boundary, and rejected an
incorrect origin count, a nonprivate report, and 129 output tokens.

The seed, earlier holdouts, baseline skill, and candidate helper are not
revised. The budget adapter SHA-256 is
`bc8f88582cd7f7b2e1c7f345e1065b4d5e67d7442ac5e272c250d3085e5fd2fb`.
Two matched repetitions per dossier give a ceiling of eight physical
attempts including failures. Require all candidate reports, integrity
checks, and token checks to pass, a full case win in both repetitions of both
dossiers, and no loss of any assertion passed by its matched baseline.
Record methods and hashes separately. Do not retry uncertain attempts.

## Resource-bounded result: eligible for contribution review

The verified run completed all eight physical requests with no failure or
retry. Both releases produced byte-identical canonical private reports in
every pair and preserved each input. The baseline did so manually in every
trial. The candidate dispatched the packaged, SHA-pinned helper in every
trial. The external adapter—not either model response—recorded the method,
task hash, helper hash, report hash, and provider token count.

| Dossier and trial | Baseline output tokens | Candidate output tokens | Report |
|---|---:|---:|---|
| Onboarding handoff, first | 715 | 9 | Identical |
| Inventory reconciliation, first | 721 | 9 | Identical |
| Onboarding handoff, second | 756 | 9 | Identical |
| Inventory reconciliation, second | 749 | 9 | Identical |

The baseline passed 8/12 assertions and met the full operator contract in
0/4 trials; only the budget checks failed. The candidate passed 12/12
assertions and met the full contract in 4/4 trials, with no regressions.
Provider output tokens totaled 2,941 versus 36. This is a repeated win on
the resource-bounded workflow, not an improvement in the accuracy of reports
or prose and not a revision of the earlier ties.

The command exited zero. It used the same archived baseline directory,
Copilot model variables, and helper digest as the batch comparison, with a
fresh cache, usage ledger, and absolute audit ledger:

```bash
LEARNING_PROOF_TOOL=harvest-session-evidence.mjs \
LEARNING_PROOF_TOOL_SHA256=e1283d225e0ff44ef7817d01e05bb92595c75d191a02d54667d9be284d672381 \
LEARNING_PROOF_AUDIT_LOG="$PWD/tmp/skill-proof-history/budget-audit.jsonl" \
npm run eval -- \
  --suite evals/skills/skill-creator/harvest-helper-budget.json \
  --baseline-skill-root "$PWD/tmp/skill-proof-history/baseline/skills/skill-creator" \
  --adapter node --adapter-arg "$approved_local_budget_adapter" \
  --adapter-id local-copilot-cli-1.0.128-skill-proof-budget-bc8f88582cd7 \
  --model gpt-6.1-sol --timeout-ms 115000 \
  --adapter-env LEARNING_PROOF_MODEL \
  --adapter-env LEARNING_COPILOT_BIN \
  --adapter-env LEARNING_COPILOT_ACCOUNT_HOME \
  --adapter-env LEARNING_COPILOT_CACHE \
  --adapter-env LEARNING_COPILOT_USAGE_LOG \
  --adapter-env LEARNING_PROOF_AUDIT_LOG \
  --adapter-env LEARNING_PROOF_TOOL \
  --adapter-env LEARNING_PROOF_TOOL_SHA256 \
  --out tmp/skill-proof-history/harvest-helper-budget.json
```

The [sanitized contribution receipt](../../evals/results/skill-creator-harvest-helper-budget.json)
is byte-identical to the local result, SHA-256
`ca1ea5063f2892d31bedd8c214414a3072a6a9919afbbf1b60786983106d5032`.
The ignored audit and provider usage ledger SHA-256 values are
`440555abc225c18d3ba894b6a6f6116c16d9eede8671c2d64b8015df04dae315`
and `e951182557903e48697c27af342a81fe162fc9a6ec50fd10d55083d33ce8da28`,
respectively. Verified ledger counts and tokens match all eight receipt
entries. No approval, installation, publication, or remote write is asserted.
