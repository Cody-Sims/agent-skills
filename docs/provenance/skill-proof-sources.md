# Source lineage audit

## Research basis

Public primary guidance checked 2026-12-17:

- The [Cochrane Handbook, §5.2.1 / MECIR C42](https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-05#section-5-2-1)
  treats the underlying study, not its reports, as the unit of evidence. Its
  linkage criteria include registration identifiers, sites, dates, and sample
  information. Separate reports may retain useful detail without counting as
  separate studies. The audit applies this to approved claim-specific origin
  IDs and retains copies without adding origins.
- The [Associated Press's attribution and corroboration guidance](https://www.ap.org/the-definitive-source/behind-the-news/when-is-it-ok-to-use-anonymous-sources/)
  distinguishes firsthand reporting from attributed material and generally
  requires separate independent sourcing for anonymous reports. The audit
  keeps attributed and unresolved records distinct from firsthand origins.
- The [National Academies' reproducibility and replicability report highlights](https://nap.nationalacademies.org/resource/25303/R&R.pdf)
  distinguish same-input computation from comparison with newly collected
  evidence. The audit requires a separate claim when the subject of verification
  changes from a calculation to the validity of its inputs.

The audit rules are an original portable adaptation. The sources do not
establish that a version is active, prove a claim, or predict model performance.

## Prior comparison

The previous prose-only experiment (24 live `gpt-6.1-sol` requests) failed its
registered gate. The baseline and prose candidate scored 8/9 → 7/9 and 7/9 →
8/9 on the seed repeats, and 9/10 → 10/10 and 10/10 → 10/10 on the holdout
repeats. It was not the basis for promoting this patch. The negative results
and receipts are retained in a separate archive. No cases, expected
answers, or output grader from that experiment are reused below.

## Registered tool comparison

Start from the complete public `web-research-and-verification` 1.2.0 tree
at `286321cca2d43e556657d972be3b52b293b08da6`. Use the same `gpt-6.1-sol`
and adapter for all runs. Both arms receive the same public dossier, prompt,
report schema, and substantive classification rules. Either arm can return a
manually calculated report. Only the candidate packages the pinned, reviewed
no-network helper. The adapter may run it at the model's choice; the scorer
does not check invocation or require a tool-use receipt.

Repeat the development suite (orchard cooperative's inventory) twice and the
holdout suite (museum labels and footpath bulletin) twice, alternating arms in
the standard runner. The three public synthetic dossiers and their answer keys
were authored independently before live comparison. Development answers do not
decide the holdout rubric or candidate contents. Each case passes only if
every count, origin, classification, source link, and exclusion reason in
`report.json` equals the manually authored key. Key order and whitespace are
irrelevant. Expected files are not staged in the model's workspace.

The ceiling is 12 physical attempts including failures. Do not retry unknown
request outcomes, swap models, or amend the materials after any live outcome.
Require all 12 verified single-request receipts, no development case regression,
and strictly positive holdout delta without per-case regression on both repeats
before declaring repeated live uplift. If this gate passes, the contribution
comparison uses holdout repetition one and retains all four result artifacts.
A tie or incomplete comparison does not establish model uplift; no model claim
is needed to demonstrate the helper's separately verified deterministic
behavior. No part of this test measures web retrieval or factual accuracy.

## Results

Copilot CLI 1.0.128 verified 12 single requests to `gpt-6.1-sol`. Both arms
passed the development case and both holdout cases in both repeats. No
repeated quality uplift was measured. Report checks do
not identify whether the model chose the helper or wrote the report itself.

| Run | Reports correct per arm | Baseline / candidate input tokens | Baseline / candidate output tokens | Baseline / candidate elapsed seconds |
|---|---:|---:|---:|---:|
| Development 1 | 1/1 | 4,917 / 5,002 | 186 / 220 | 18.14 / 14.75 |
| Development 2 | 1/1 | 4,914 / 5,006 | 186 / 222 | 33.17 / 12.68 |
| Holdout 1 | 2/2 | 10,285 / 10,452 | 857 / 888 | 35.93 / 28.32 |
| Holdout 2 | 2/2 | 10,285 / 10,451 | 849 / 913 | 44.08 / 36.88 |

These are observed totals for this adapter and these dossiers, not a general
latency estimate or a token or credit savings claim. No result was promoted as
a previous-release pass-rate comparison. The helper's new capability is
verified offline by the independent dossiers and malformed-input, lineage,
and report-grader checks in `audit-source-lineage.test.mjs`.

## Registered batch-scale holdout

This is a fixed prospective test of the same packaged helper and the exact
previous release, not a revision of either earlier trial. The two new dossiers
are invented public-information audits of a county recycling program and an
arts festival, each with five claims and 90 source observations. They combine
shared evidence across publishers, superseded or withdrawn originals, wrong
or missing versions, and missing, circular, or opaque attribution. Both include
positive controls with distinct firsthand origins and negative controls with
many apparent sources but zero or one eligible origin.

An editorial verdict sheet labels each observation and gives aggregate counts
and distinct origin IDs independently of the helper. Serialization shuffles
rows by a fixed digest and aligns the issued answer rows with task order; it
does not follow links or decide eligibility. Answer keys stay outside staged
fixtures. The same full dossier, policy, output schema, and manual option
apply to both arms. Grade each exact `report.json` against the issued key,
ignoring object-key order and whitespace, not how it was produced.

Use the reviewed audited adapter and unchanged helper with `gpt-6.1-sol`.
Two repetitions of both cases and both arms allow exactly eight physical
attempts. Do not retry unknown outcomes or change fixtures, helper, or grader
after trials start. Require eight verified single-request receipts, both
candidate reports exact in each repeat, strictly positive candidate correctness
delta in each repeat, and preservation of every baseline pass. Only then
reference holdout repetition one in a `previous-release` comparison and
retain both sanitized repetitions. The local ledger binds fixture, method,
helper and report identities; a known malformed response is graded like a
wrong report in either arm. A transport failure is incomplete evidence, not
a scored miss. The finding is bounded to exact reports from prestructured
batches of this size, not truth, retrieval, field collection, or all use cases.

### Ordinary batch result

The eight single-request `gpt-6.1-sol` receipts matched the paired results.
Both arms were exact for both dossiers in both repetitions. The audited
fixture and canonical report hashes matched between arms for every pair;
the reviewed adapter reads the task and writes only the report. This trial
did not include a separate post-run input snapshot. The ledger records four
manual baseline reports and four packaged-helper candidate reports.

| Repeat | Exact reports per arm | Baseline / candidate input tokens | Baseline / candidate output tokens | Baseline / candidate elapsed seconds |
|---|---:|---:|---:|---:|
| 1 | 2/2 | 14,772 / 14,940 | 5,136 / 35 | 87.57 / 10.61 |
| 2 | 2/2 | 14,777 / 14,938 | 5,156 / 37 | 85.29 / 10.25 |

This is a correctness tie, not a promoted comparison. The lower observed
dispatch output with unchanged exact report contents motivates the distinct
host-budget acceptance task below. It does not imply a provider output cap,
universal speedup, or general correctness improvement.

## Registered resource-bounded acceptance

Two independently authored, fresh public synthetic dossiers concern an
observatory program (20 observations) and a cooperative washhouse (21).
Both arms receive the complete same data, policy, output schema, and manual
option. The helper and existing exact-report oracle remain unchanged.

The host requires all three independently scored outcomes on each task:
an exact durable `report.json`, an unchanged `task.json`, and at most
128 provider-reported model output tokens. The budget oracle reads the
adapter-written `report-metrics.json`, including the pinned model ID. Check
that these budget verdicts agree with the verified usage receipts; no model
statement about its own usage counts. This dispatch budget does not constrain
the tool's report size, and tool selection is not itself a scoring condition.

Run two repeats of both cases and arms, at most eight physical attempts.
Freeze prompts, fixtures, answer keys, and graders before receiving results.
Require all eight pinned-model single-request receipts, all candidate
assertions passing, at least one baseline bundle rejection in each repeat,
and strictly positive assertion delta without loss of any baseline pass in
both repeats. If met, the contribution references repetition one; any uplift
is acceptance under this particular dispatch budget, not generic correctness
or a platform limit. Incomplete or regressing runs yield no new claim.

### Resource-bounded result

The eight single-request `gpt-6.1-sol` receipts matched the paired results.
Both arms produced the same exact reports and left inputs unchanged in every
pair. The ledger records manual baseline output and the pinned helper in all
candidate attempts. The observed budget verdicts matched the provider usage
receipts for every case.

| Repeat | Assertions, baseline → candidate | Complete accepted reports, baseline → candidate | Output tokens, baseline → candidate | Input tokens, baseline → candidate |
|---|---:|---:|---:|---:|
| 1 | 4/6 → 6/6 | 0/2 → 2/2 | 1,311 → 68 | 10,851 → 11,011 |
| 2 | 4/6 → 6/6 | 0/2 → 2/2 | 1,345 → 65 | 10,842 → 11,015 |

The baseline used 635–692 dispatch output tokens per case; the candidate used
32–36. Summed adapter elapsed times were 39.15 → 20.89 seconds and
49.75 → 13.31 seconds. The uplift is acceptance under the specified 128-token
dispatch budget, not higher factual accuracy, a platform cap, or a claim of
universal resource savings.

The contribution comparison uses
[repeat one](../../evals/results/web-research-and-verification-source-lineage-budget-r1.json)
and preserves
[repeat two](../../evals/results/web-research-and-verification-source-lineage-budget-r2.json).
The artifacts bind the archived public baseline tree
`e2d502750d4c6442d9fc311985a9198ab553dffb698099a76637ec361bf68c4a`
and the unchanged packaged candidate tree
`6f9111f5c2e1dcb17c433b9d604c53426da56efcd176c59f31cfd4c55a1ac768`.

The local adapter pins the helper SHA-256
`cc51e099856277a2f00f6898a01c01fb033e3e1d77e8147619145c34464c449e`;
the adapter SHA-256 is
`bc8f88582cd7f7b2e1c7f345e1065b4d5e67d7442ac5e272c250d3085e5fd2fb`.
The audit ledger verifies the frozen task bytes and the canonical report
(sorted object keys, preserved array order, and one trailing newline) against
the independent answer key in all eight attempts:

| Dossier | Task SHA-256 | Canonical report SHA-256, both arms and both repeats |
|---|---|---|
| Observatory | `8a30b2343881b4d64e3864cc529b804d6ac141e1f326a0711a21b82eb71e8b1d` | `7c04465088e08b42d75d25eceeab424248a091395784ee71b703292065a3f678` |
| Washhouse | `9724865775dbf498bee28faaddbc52cc3d068daf83ec44e51f9e2ea21efd2d2e` | `8d359571891f1a5e75e5d030baf03b127e048a6cd93a3c181cbb76ca455a3dd2` |

The public result records hash the adapter's completion message separately
from the report. The local audit ledger and provider usage receipts are retained
outside the catalog. Only synthetic dossiers were sent to the model.
