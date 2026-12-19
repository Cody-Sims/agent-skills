# Round-2 preregistration: development phase and gate-model rule

Recorded before any round-2 skill-comparison request. Smoke requests were
skill-independent (baseline arm only, one tiny case) and informed only envelope
validity and cost.

## Development phase

- Candidate trees: the delivery worktree at launch. Each preregistration check
  file records the exact candidate and baseline tree hashes.
- Baselines: no skill, except `browser-ui-verification` (tree published on main at
  2c2e51d, SHA-256 24fc54a32ccf943b0c03937494a1db60501e8657fc1edde75483c636b590100e)
  and `ui-prototype-exploration` (main at 2c2e51d, SHA-256
  942ec2cb25d38016e7d2e51fa88c9a97323feebcbd433c3c75e6aee34a2db6c6).
- Models: mai-code-2-flash, claude-haiku-5.5, gpt-6-luna. One request per arm per
  case per model; ceiling six requests per suite per model.
- Purpose: calibrate difficulty, diagnose behavior, and decide generalizable skill
  edits. Development results support nothing else.

## Gate-model rule (candidate results are not an input)

1. For each model, pool the **baseline** assertion pass rate across all development
   suites.
2. A model qualifies if the pooled baseline rate is between 0.30 and 0.85
   inclusive, so tasks are neither at floor nor at ceiling for it.
3. The gate model is the cheapest qualifying model by smoke credits per request
   (mai-code-2-flash, then gpt-6-luna, then claude-haiku-5.5). If none qualifies,
   it is the model whose pooled baseline rate is nearest 0.575.
4. A strong-model non-regression run uses gpt-6.1-sol on the final suites.

## Decision rule per skill (final suites)

- **Proven (eligible for contribution review):** on the gate model the candidate
  assertion pass rate exceeds the baseline rate, with no run invalidated by a
  malformed reply, and on gpt-6.1-sol the candidate rate is not below the baseline
  rate.
- **Not proven:** a tie or regression on the gate model, or a regression on the
  strong model. The skill is left out of the pull request's evidence set and its
  result is reported.
- A run with a malformed reply is diagnostic only; one complete re-run is allowed
  solely for that reason, and both runs are reported.
- All preregistered runs are reported, including ties, regressions, and failures.
  No prompt, fixture, oracle, threshold, or model list changes after a run.
