# Measurement Checks

## Rates and lift

Use a consistent eligible population and observation window.

- Conversion = converted eligible units / eligible units entering the funnel.
- Absolute change in percentage points = 100 * (treatment rate - control rate).
- Relative lift = (treatment rate - control rate) / control rate.
- Relative lift is undefined when the control rate is zero; do not report
  infinity as a useful impact claim.
- Retention = cohort units meeting the defined return condition / eligible
  starting cohort units. A cohort not old enough for the window is immature,
  not zero-retention.

Example (synthetic, descriptive only): control 200/1,000 = 20%; treatment
230/1,000 = 23%; absolute change +3 percentage points; relative lift +15%.
These counts do not by themselves establish randomization, causal validity,
adequate power, or acceptable guardrails.

## Experiment design

1. Specify the randomization unit, primary metric, population, allocation,
   baseline, MDE (absolute or relative), significance level, power, and
   one/two-sided hypothesis before estimating sample size.
2. Use a documented statistical method suitable for the metric and design.
   Binary proportions, skewed revenue, repeated observations, cluster assignment,
   and network effects need different assumptions. Do not substitute event
   counts for independent units.
3. Report sample per arm versus total, estimated eligible exposure per day,
   missing/delayed outcomes, business cycles, and feasibility. Obtain statistical
   expertise when design assumptions cannot be justified.
4. Define the analysis window and stopping rule. Do not repeatedly peek at a
   fixed-horizon significance test; use a justified sequential design if needed.
5. Check sample-ratio mismatch, assignment and exposure integrity, exclusions,
   missingness/attrition, multiple testing, and guardrails before a ship decision.
6. Report uncertainty intervals with their method. Statistical significance does
   not imply practical importance. "Not significant" is not "no effect";
   equivalence/noninferiority need their own prespecified margins and designs.

## Evidence limits

Before/after trends may reflect seasonality, mix changes, campaigns, instrumentation,
or regression to the mean. Segment discoveries after the result are exploratory.
An attractive aggregate can hide harm to a subgroup. Label observational evidence,
small samples, immature cohorts, and unknown assignment as limitations; propose
next evidence instead of retrofitting a causal story.
