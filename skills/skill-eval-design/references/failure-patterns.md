# Failure patterns in paired skill evaluations

Load when auditing a suite, diagnosing a tie or regression, or deciding whether a
result is trustworthy. Each row names a symptom, its usual cause, and the control
that prevents it.

## Contents

- [Pattern table](#pattern-table)
- [Classifying a tie or regression](#classifying-a-tie-or-regression)
- [Controls checklist](#controls-checklist)

## Pattern table

| Pattern | Symptom | Cause | Control |
|---|---|---|---|
| Ceiling | Baseline passes every assertion; the result ties. | The task has no trap a strong model misses. | Add a realistic trap; calibrate on development cases only; report the tie. |
| Undocumented representation | Both arms fail the same assertion; changing only the representation passes. | The oracle expects a form the prompt never stated. | State the representation in the prompt; normalize equivalents; add a valid-alternative control. |
| Narrow allowlist or exact set | A legitimate extra item is rejected. | The oracle lists only some items the task needs, or demands set equality. | Allow the full set the task justifies; require exactness only when the prompt does. |
| Format artifact | One arm scores zero on a parse failure and the delta looks like uplift. | JSON-escaped file bodies or another brittle reply envelope. | Delimited blocks or real file edits; a malformed reply makes the run diagnostic only. |
| Selection by baseline | A large uplift disappears on rerun. | Cases were chosen or kept because the baseline failed them in a pilot. | Choose cases before any run; calibrate on development cases; use a fresh baseline. |
| Tuning on the holdout | Final results improve after edits. | Prompt, skill, or oracle changed after final answers were seen. | Seal finals; freeze trees; a post-run edit burns the finals. |
| Model fishing | Uplift appears on one model only. | Models were tried until one produced a win. | Preregister the model list and gate model; report every run. |
| Retry until green | Pass rate rises across attempts. | Failures were rerun or discarded. | Preregister an attempt ceiling; never retry an uncertain billed attempt; report failed attempts. |
| Stale baseline | The previous release is an old tag. | The target branch moved. | Integrate the latest target first; the baseline is the tree published there. |
| Vocabulary leak | The candidate wins by echoing a term. | The prompt or fixture uses the skill's jargon. | Phrase prompts as the user would. |
| Oracle overreach | An oracle reads or executes beyond the workspace. | Model output is treated as code. | Data-only oracles; scan for forbidden capabilities. |
| Weak sample | A win rests on one assertion. | One reply per arm per case. | Report assertions improved and regressed; state the sample; do not generalize. |
| Review as oracle audit | The reviewer re-checks keys instead of judging. | The question restates an assertion. | Ask about reasoning and actionability. |

## Classifying a tie or regression

Use development evidence only. Replay the retained outputs against the oracle and
record one cause per failed assertion.

- **Behavior:** the output is wrong for the stated task. The skill needs a
  generalizable change, then fresh cases.
- **Oracle ambiguity:** a valid answer is rejected or an invalid answer accepted.
  Fix the oracle for new cases; never rescore the spent run.
- **Prompt ambiguity:** two reasonable readings exist. Rewrite the prompt for new
  cases.
- **Format:** the reply could not be parsed. Fix the envelope for new runs; the
  spent run stays diagnostic only.
- **Noise:** a single assertion flipped with no pattern. Report it as noise, not
  uplift or regression.

## Controls checklist

- Two distinct valid answers that pass every assertion.
- One mutation per assertion that fails exactly that assertion.
- A naive restatement of the task that fails at least one assertion.
- An independent reviewer's false-reject and false-accept attempts, resolved
  before the freeze.
- A static scan of oracle code: no process spawning, network, writes, dynamic
  imports, `eval`, or paths outside the workspace.
- Recorded hashes for the skill trees, suite, fixtures, oracles, and controls.
