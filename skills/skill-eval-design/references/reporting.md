# Reporting a paired evaluation

Load when writing the evidence report or reviewing someone else's.

## Required content

1. **Claim and decision.** The behavior tested, the baseline, and the decision the
   evidence supports.
2. **Preregistration.** Tree hashes, suites, models, case counts, request ceiling,
   gate model, and decision rule, with the date they were fixed.
3. **Runs.** Every run on every model, including ties, regressions, failed
   attempts, format failures, and re-runs, with request counts and cost.
4. **Per-case results.** Assertions passed by each arm, and which assertions
   improved or regressed. Rates alone hide offsetting changes.
5. **Diagnosis.** For each tie or regression, the classified cause from
   development evidence: behavior, oracle ambiguity, prompt ambiguity, format, or
   noise.
6. **Integrity.** Receipt verification, input hashes, isolation, and what an
   independent reviewer checked.
7. **Limits.** The sample size; what was not measured, such as rendering, devices,
   real file edits, native skill selection, or token savings; any pending human
   review.
8. **Recommendation.** What the evidence supports. Promotion and merge belong to
   the maintainer.

## Rules

- Do not describe a tie as a pass or a regression as noise without the classified
  cause.
- Do not report a rate from a run that contained a malformed reply as uplift.
- Do not change the suite, oracle, threshold, or model list to improve the report.
- Keep sealed final cases out of the report until the run is complete.
- A report written by the agent that ran the evaluation is not approval.
