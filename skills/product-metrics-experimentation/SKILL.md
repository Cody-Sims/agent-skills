---
name: product-metrics-experimentation
description: "Defines product success metrics and evaluates funnels, retention cohorts, and controlled experiments. Use when choosing a North Star, diagnosing conversion or retention, planning an A/B test, or interpreting experiment results; not for market sizing, qualitative interviews, or changing production analytics."
license: MIT
metadata:
  version: "1.0.0"
  author: "Cody-Sims"
  tier: experimental
---

# Product Metrics Experimentation

Turn a product question into an operational measurement and decision plan.
Distinguish descriptive patterns, causal evidence, and business significance.

## Inputs and boundaries

Use the product objective, population, event definitions, time window, supplied
data, and decision. Ask for missing denominators or design details before making
claims that depend on them. Do not query private systems, alter instrumentation,
enroll users, or deploy experiments without explicit authorization.

## Workflow

1. Define the user value and business outcome. Build a small metric tree:
   primary outcome or North Star, input drivers, diagnostic metrics, and
   guardrails for quality, revenue/cost, privacy, safety, and user experience.
   A North Star must represent recurring value, not just a vanity count.
2. Give every metric a contract: name, numerator, denominator, eligible population,
   unit of analysis, event/property definitions, exclusions, deduplication,
   aggregation, timezone, window, source, owner, and missing-data behavior.
   Distinguish users, accounts, sessions, events, and revenue.
3. Audit instrumentation and data quality: missing/duplicate events, identity
   stitching, bots/internal users, selection changes, delayed data, consent,
   exposure logging, and inconsistent time ranges. If data are insufficient,
   produce a collection plan rather than a confident diagnosis.
4. For funnels, specify ordered steps, entry eligibility, conversion window,
   and unique-unit denominators. For retention, specify acquisition/activation
   cohort, return action, elapsed interval, and exact-day versus rolling return;
   exclude or flag immature cohorts. Segment only with adequate data and a
   stated reason. Do not infer causation from a before/after chart.
5. For an experiment, write hypothesis, treatment/control, randomization unit,
   eligibility/exposure, one primary outcome, guardrails, baseline rate, minimum
   detectable effect (MDE), significance level, power, allocation, and analysis
   plan before seeing results. Match analysis to randomization; account-level
   assignment is not independent user-level assignment.
6. Assess feasibility: required sample and traffic, run length for full business
   cycles and delayed outcomes, interference/network effects, and harmful or
   deceptive treatments. No fixed "two weeks" rule. Low traffic may justify
   usability work or staged observational evidence, with causal limits stated.
   Never invent a sample-size calculation; show inputs, method, and assumptions.
7. For results, check assignment/sample-ratio mismatch and exposure integrity
   before interpreting lift. Report counts, absolute percentage-point change,
   relative lift, uncertainty interval and method, practical effect versus MDE,
   and guardrail results. Address repeated peeking, multiple comparisons, novelty,
   seasonality, attrition, and prespecified versus exploratory segments.
8. Recommend ship, iterate, stop, or inconclusive using the prespecified rules.
   A p-value is not the probability the hypothesis is true; nonsignificance
   does not establish equivalence or no effect. If design or inputs are invalid,
   withhold the causal/ship claim. Log what additional evidence is needed.

## Output and check

Return the metric dictionary, funnel/cohort analysis or experiment plan/result,
calculation trail, data-quality limitations, and decision with guardrails and
next review. Explain technical terms plainly. Recompute arithmetic from supplied
counts and verify units, population, maturity, and interval assumptions.

Read [measurement checks](references/measurement-checks.md) when calculating
conversion, retention, experiment lift, or a proposed sample size.

## Practice references

Original workflow informed by [Amplitude's experiment goals](https://amplitude.com/docs/feature-experiment/workflow/define-goals)
and [Microsoft's sample-ratio mismatch guidance](https://www.microsoft.com/en-us/research/articles/diagnosing-sample-ratio-mismatch-in-a-b-testing/).
Use design-appropriate statistical methods rather than treating this checklist
as a substitute for specialist analysis.
