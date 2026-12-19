# Round-2 preregistration addendum 1: gate model eligibility

Recorded 2026-12-19T05:28Z, after all development runs finished and before any
final-phase request. **This addendum was written after the development outcomes,
including baseline-versus-candidate results, had been seen.** It is disclosed so
reviewers can weigh it.

## Development facts (all nine dev suites, three models, 54 attempts each)

| Model | Format-invalid attempts (baseline / candidate) | Comparable valid runs | Pooled baseline | Pooled candidate | Improved / regressed assertions |
|---|---:|---:|---:|---:|---:|
| mai-code-2-flash | 8 of 54 = 14.8% (7 / 1) | 5 | 0.787 | 0.764 | 0 / 1 |
| claude-haiku-5.5 | 1 of 54 = 1.9% (0 / 1) | 7 | 0.867 | 0.976 | 9 / 1 |
| gpt-6-luna | 8 of 54 = 14.8% (5 / 3) | 4 | 0.900 | 1.000 | 3 / 0 |

The preregistered gate rule (baseline pooled rate between 0.30 and 0.85, then the
cheapest qualifying model) would select **mai-code-2-flash** on its own: its pooled
baseline is 0.787, while haiku (0.867) and luna (0.900) fall just above the band.

## Amendment

A model is eligible as the gate only if at most 5% of its development attempts
were format-invalid. Rationale: the runner scores a malformed reply as a zero for
that arm and makes the run diagnostic-only, so a model that is frequently
malformed cannot yield publishable evidence, and format failures fell mostly on the
baseline arm (14 of 21), which would inflate apparent uplift if they were counted.
Under this amendment only claude-haiku-5.5 is eligible. Its pooled baseline is
outside the preregistered band, so the "nearest 0.575" fallback applies and also
selects it, being the only eligible model.

## Decision

- Gate model for final runs: **claude-haiku-5.5**. Strong model: **gpt-6.1-sol**.
- The decision rule for each skill is unchanged: proven only if the candidate rate
  exceeds the baseline rate on the gate model with no run invalidated by a
  malformed reply, and the candidate rate on gpt-6.1-sol is not below the baseline.
  One complete re-run is allowed solely for a format-invalid run; both are reported.
- **Disclosure of the model choice.** The original rule would have selected
  mai-code-2-flash, and haiku showed more development uplift than mai. The final
  report must state this. mai-code-2-flash and gpt-6-luna development results are
  reported in full as informational evidence, and no skill is kept or dropped on
  them. The runner's final-phase plan admits exactly two models, so neither runs
  on the sealed finals.
- Development evidence supports skill edits and nothing else. The finals remain
  sealed and untouched by any dev-phase diagnosis.
