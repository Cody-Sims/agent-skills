---
name: skill-eval-design
description: "Designs, audits, and reports paired baseline-versus-candidate evaluations of agent skills so a pass can fail honestly. Use when planning skill evals, holdouts, oracles, graders, or model comparisons, interpreting ties, regressions, or invalid runs, or judging whether evidence supports promoting a skill; not for writing skill content, auditing ordinary application tests, or running unrelated benchmarks."
license: MIT
metadata:
  version: "1.0.0"
  author: "Cody-Sims"
  tier: experimental
---

# Skill Eval Design

Plan, audit, and report paired evaluations of an agent skill. Evidence counts
only if it could have shown no gain. Design and judge the evidence; do not
rewrite the skill under test, approve promotion, or merge.

## Workflow

1. **Bound the claim.** Name the behavior the skill changes, the baseline (no
   skill, or the tree currently published on the target branch), the models, and
   the decision the evidence will support. Prose style, tool choice, resource
   use, and real file changes each need a measurement that can see them.
2. **Preregister before spending.** Record candidate and baseline tree hashes,
   suites, models, case counts, request ceiling, gate model, and decision rule
   with the [template](assets/preregistration.md). Save the dry run. Fix the
   model list now; never choose it from results.
3. **Split and seal.** Development cases may be run, read, and used to revise the
   skill. Final cases come from a different author, with no model output for that
   skill, and run once per model on a frozen tree. Freeze trees before anyone
   reads final answers; a later skill edit burns the finals.
4. **Make cases discriminating.** Give each case a realistic trap that a careful,
   unguided strong model could miss and that the skill's procedure prevents.
   State every graded path, key, enum, and representation in the prompt. Calibrate
   difficulty on development cases only. Never keep or drop a case by how a
   baseline answered it. Trace each proposed assessment item from its source
   record through every filter to inclusion and reporting. Treat any condition
   derived from earlier measured outcomes as outcome-dependent selection, even
   if the condition appears only as a status or label in another document.
5. **Make oracles trustworthy.** Normalize equivalent representations; avoid
   exact-set equality and undocumented allowlists unless the prompt demands them.
   Ship controls per case: two distinct valid answers that pass, a mutation per
   assertion that fails exactly that assertion, and a naive answer that fails.
   Compare each human sign-off question with the automated predicate it is meant
   to complement. If both would approve the same answer using the same fields or
   threshold, the sign-off supplies no independent judgment: say so and replace
   it with a question about reasoning, actionability, or consequences.
   Have an independent reviewer look for false rejects, false accepts, and
   ambiguity, and scan oracle code for forbidden capabilities. Read
   [failure patterns](references/failure-patterns.md) when auditing a suite or
   interpreting a surprising result.
6. **Protect the instrument.** Send identical prompts to both arms; only the skill
   tree differs. Use a reply format that cannot fail for reasons unrelated to the
   skill (delimited blocks or real file edits, not JSON-escaped code). A malformed
   reply scores zero, makes the run diagnostic only, and cannot publish uplift.
   Verify one funded request per arm per case, stop on a transport, receipt, or
   grader failure, and never retry an uncertain billed attempt.
7. **Interpret and report.** Report every preregistered run, including ties,
   regressions, failed attempts, and format failures, with assertions improved
   and regressed per case. Classify each tie or regression as behavior, oracle
   ambiguity, or format using development evidence. After any run, do not edit a
   prompt, fixture, oracle, threshold, or model list. A tie is not a pass. Use the
   [reporting checklist](references/reporting.md) for the write-up.

## Stop and output

Return a preregistered plan, a suite review with ranked findings, or an evidence
report. State the sample (one reply per arm per case is weak variance evidence),
what was not measured, pending human review, and that promotion and merge belong
to the maintainer. Never treat an agent's own report as approval. Before
returning a review, read back each coded finding and check that its target,
observation, and remedy describe the same problem. When the
requester specifies an output file, format, schema, or destination, deliver
exactly that, confirm it is present and parses as required before claiming
completion, and do not substitute prose.
