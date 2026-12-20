# UI delivery skill sources and evaluation boundary

Consulted December 18, 2026. These first-party workflows use original prose,
templates, and synthetic cases. The sources below informed techniques; no
third-party skill text, assets, scripts, installers, or hooks are redistributed
or required. An external name or recommendation is not a dependency.

| Source | Technique used here | Limit |
|---|---|---|
| [Anthropic frontend-design](https://github.com/anthropics/skills/tree/main/skills/frontend-design) and [Impeccable design workflow](https://impeccable.style/designing/) | Ground the visual direction in real subject matter and existing product context. Compare meaningful choices before committing to a design. | No preset aesthetic or rules copied; no uplift claimed from source popularity. |
| [Impeccable design workflow](https://impeccable.style/designing/) and [Google DESIGN.md](https://github.com/google-labs-code/design.md) | Keep reusable design context alongside implementation; map semantic roles to actual tokens and components. | The template is not an implementation of Google's file format. |
| [Vercel Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines/blob/434b7f91364665f2f733b310ec54809bf8f37937/command.md) and [W3C accessibility evaluation](https://www.w3.org/WAI/test-evaluate/tools/) | Name and exercise focus, interaction, and state checks; supplement automation with manual evidence. | Project and platform policy determine thresholds. Tools do not prove conformance. |
| [WCAG reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) and [text resize](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) | Verify narrow CSS reflow separately from text enlargement. | Web criteria are not a game layout specification. |
| [Playwright visual comparisons](https://playwright.dev/docs/test-snapshots) | Compare matched states under a pinned rendering environment instead of equating screenshot capture with a regression diff. | Apply only with an available and appropriate browser baseline. |
| [Nielsen Norman Group usability heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/) and [Impeccable critique](https://impeccable.style/docs/critique) | Review task comprehension, feedback and recovery independently of taste; ground findings in observations. | This review is not user research or an accessibility audit. |
| [Xbox Accessibility Guidelines](https://docs.xbox.com/build/game-principles/accessibility/xbox-accessibility-guidelines) and [Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/full-list/) | Design game UI for focus, readable and redundant cues, multiple inputs, and accessible first run; test the actual player journey. | Guidance, not certification. Respect supported engine and device profiles. |

## What evidence counts

Structural checks and synthetic controls establish catalog and instrument
integrity, not model uplift. The paired runs below grade responses against
supplied tasks on exact skill trees. Four gate-model contributions qualified
on this instrument only. Earlier approvals do not attest the revised browser
or prototype trees. Five unproven skills enter under a maintainer safety
exception, not as measured uplift or a maturity claim.

## Paired comparison history

### Round 1

`gpt-6.1-sol` made 32 requests across 16 cases. No skill showed qualifying
uplift: five tied, browser and game verification regressed, and the
implementation run was diagnostic because an unparseable JSON reply gave one
baseline case a zero. Several baselines were already at ceiling. Offline
diagnosis also found overconstrained or undocumented oracle expectations.
Those findings inform the instrument, not a rescore or proof of skill failure.
The tie count comes from the Round 1 result rows; the Round 2 protocol's
overview says four.

### Round 2: protocol and development

The [preregistration trail](ui-delivery-round2.md) separates development from
independently authored final cases. Both arms used the same model, task,
fixtures and assertions. The baseline was no skill except for
`browser-ui-verification` and `ui-prototype-exploration`, which used their exact
trees published on main at `2c2e51d`. The final skill trees were frozen at
`821f909`; no skill or scoring changes followed the freeze.

Addendum 1 was written **after the development outcomes, including candidate
results, had been seen**, and before any final request. The original
baseline-only rule would have selected `mai-code-2-flash`; Haiku had shown more
development uplift. The amendment required no more than 5% format-invalid
development attempts. Only `claude-haiku-5.5` qualified; its pooled baseline
was outside the 0.30–0.85 band, so the nearest-0.575 fallback selected it. The
other development models did not run on the finals or decide which skills
were included.

| First-pass model | Format-invalid attempts (baseline / candidate) | Comparable runs | Pooled baseline → candidate (as recorded in Addendum 1) | Assertions improved / regressed |
|---|---:|---:|---:|---:|
| `mai-code-2-flash` | 8/54 (7 / 1) | 5 | 0.787 → 0.764 | 0 / 1 |
| `claude-haiku-5.5` | 1/54 (0 / 1) | 7 | 0.867 → 0.976 | 9 / 1 |
| `gpt-6-luna` | 8/54 (5 / 3) | 4 | 0.900 → 1.000 | 3 / 0 |

Development assertion counts below are baseline → candidate. **F** means a
format-invalid run; numbers are diagnostic only. **B** means blind review
was blocked; the public summary withholds the rates. The first Haiku pass
is in the development archive; the active summary includes the second.
An unmatched preregistration in `notRun` is not another billed run.

| Skill | Flash | Haiku first | Luna | Haiku second |
|---|---:|---:|---:|---:|
| `browser-ui-verification` | 14/15 → 14/15 | 11/15 → 15/15 | 14/15 → 15/15 | 15/15 → 15/15 |
| `game-ui-design` | 6/9 → 7/9 F | 9/9 → 9/9 | 9/9 → 9/9 | 9/9 → 9/9 |
| `game-ui-verification` | 7/9 → 7/9 | 8/9 → 9/9 | 9/9 → 9/9 | 9/9 → 8/9 |
| `skill-eval-design` | 4/21 → 13/21 F | — B | 18/21 → 14/21 F | — B |
| `ui-design-direction` | 3/9 → 8/9 F | 8/9 → 9/9 | 6/9 → 9/9 F | 8/9 → 9/9 |
| `ui-design-review` | 2/15 → 8/15 F | 15/15 → 10/15 F | 5/15 → 15/15 F | 15/15 → 11/15 |
| `ui-design-system` | 8/9 → 7/9 | 8/9 → 9/9 | 6/9 → 3/9 F | 9/9 → 7/9 |
| `ui-implementation-standards` | 6/6 → 6/6 | 6/6 → 6/6 | 4/6 → 6/6 | 6/6 → 6/6 |
| `ui-prototype-exploration` | 2/6 → 2/6 | 4/6 → 5/6 | 2/6 → 4/6 F | 4/6 → 6/6 |

The diagnoses informed general workflow edits, not prescriptions for final
answers:

- Browser verification checks composited contrast in the observed state.
  Design review separates a missing required cue in an observed view from
  an unobserved view, and does not infer task completion from appearance.
- Game design separates visual, focus, and announcement order. Game
  verification separates measurements from threshold verdicts and lists
  independent checks that can proceed when another cell is blocked.
- Design direction checks physical fit, simultaneous cues, and permitted
  actions before ranking a direction. Design system follows the requested
  serialization, including scalar identifiers rather than nested wrappers.
- Implementation traces conditional consumers and distinguishes defaults,
  effective overrides, and perceivable results. Prototype exploration
  preserves committed state through exits, replays all branches, and
  follows the requested option count and starting state.
- Several workflows check the requested artifact path and schema before
  handoff. Evaluation design checks whether human review adds judgment
  beyond automation and traces which cases filters actually select.

### Instrument and audit trail

After both Haiku dev passes and before any final request, Addendum 2 added
replication and symmetric voiding in response to variation across passes
and displaced file blocks. Each final suite has four distinct cases run
three times, with questions only on the first replicate. The runner
captures and classifies both replies before grading; a formatting slip gives
both arms zero for that pair. More than 25% voids or any void of a
question-bearing pair makes the run diagnostic only and permits one complete
format rerun. A transport, receipt, or grader failure stops the run and is
not a format rerun.

Addendum 2b records six independent reviews before the freeze, covering reply
framing, paired grading, freeze and launch seals, blind review and
evidence staging, and mutation-test coverage. The audit reports' verdicts
and finding counts are indexed [with their hashes](ui-delivery-round2.md).
All six returned NO-GO; the sixth had one mutation-test gap. The v2.1g
confirmation was GO after a test-only change; production runner bytes did
not change from v2.1f. This was not a guarantee against every parsing, blind
review, or scoring defect.

### Frozen finals

A skill met the rule only if the Haiku gate improved on a publishable run
and the `gpt-6.1-sol` strong model did not regress on the same instrument.
Only gate winners ran on Sol. Rates are assertion pass rates; exact counts
are included. `+ / −` counts matched assertions improved / regressed.
W/L/T is the count of retained replicates won, lost, or tied by assertion
count. The two-sided sign test uses non-tied pairs only; it does not change
the decision.

| `claude-haiku-5.5` gate | Baseline → candidate | + / − | W/L/T | Sign p | Voids | Credits | Result |
|---|---:|---:|---:|---:|---:|---:|---|
| `browser-ui-verification` | 33/36 (91.67%) → 35/36 (97.22%) | 2 / 0 | 2/0/10 | 0.5 | 0 | 5.7765585 | Met rule |
| `game-ui-design` | 19/24 (79.17%) → 21/24 (87.50%) | 3 / 1 | 2/0/10 | 0.5 | 0 | 4.062521 | Met rule |
| `game-ui-verification` | 23/24 (95.83%) → 23/24 (95.83%) | 1 / 1 | 1/1/10 | 1 | 0 | 4.6355835 | Tie |
| `skill-eval-design` | — | — | — | — | — | 0.5376455 | Incomplete |
| `ui-design-direction` | 35/36 (97.2%) → 33/36 (91.7%) | 1 / 3 | 0/2/10 | 0.5 | 0 | 3.679646 | Regression |
| `ui-design-review` | 29/36 (80.56%) → 32/36 (88.89%) | 4 / 1 | 3/0/9 | 0.25 | 0 | 4.309271 | Met rule |
| `ui-design-system` | 31/36 (86.11%) → 33/36 (91.67%) | 2 / 0 | 2/0/10 | 0.5 | 0 | 4.242846 | Met rule |
| `ui-implementation-standards` | 39/48 (81.25%) → 39/48 (81.25%) | 0 / 0 | 0/0/12 | — | 0 | 5.364621 | Tie |
| `ui-prototype-exploration` (first) | 46/51 (90.20%) → 46/51 (90.20%), diagnostic only | 0 / 0 | 0/0/11 | — | 1 | 10.8868835 | `complete-void-needs-rerun` |
| `ui-prototype-exploration` (only rerun) | 51/51 (100%) → 51/51 (100%) | 0 / 0 | 0/0/12 | — | 0 | 10.769146 | Tie |

The first prototype run voided one question-bearing pair after a baseline
framing slip. Both passed 46/46 retained assertions (100%). `skill-eval-design`
stopped at its first case after two funded requests: a frozen oracle returned
`undefined` for an unresolved citation. Offline diagnosis identified 16
affected issue oracles, but not the historical arm or assertion. There is
no score or rerun. The maintainer chose a separate preregistered repair experiment;
its [result](#follow-up-skill-eval-design-repair-experiment) is below.

| `gpt-6.1-sol` strong | Baseline → candidate | + / − | W/L/T | Voids | Credits |
|---|---:|---:|---:|---:|---:|
| `browser-ui-verification` | 36/36 (100%) → 36/36 (100%) | 0 / 0 | 0/0/12 | 0 | 47.99564 |
| `game-ui-design` | 24/24 (100%) → 24/24 (100%) | 0 / 0 | 0/0/12 | 0 | 34.84052 |
| `ui-design-review` | 33/36 (91.67%) → 33/36 (91.67%) | 0 / 0 | 0/0/12 | 0 | 35.30452 |
| `ui-design-system` | 36/36 (100%) → 36/36 (100%) | 0 / 0 | 0/0/12 | 0 | 30.31352 |
| `game-ui-verification`, `skill-eval-design`, `ui-design-direction`, `ui-implementation-standards`, `ui-prototype-exploration` | Not run | — | — | — | — |

All four strong runs tied, satisfying non-regression but not establishing
uplift. No sign test applies to all-tied runs. The four staged Haiku gate
comparisons passed contribution validation; the advisory Sol ties do not
meet its strict-uplift check. Strong review remains pending for
`game-ui-design` and `ui-design-review`, not required for the other two.
The five other skills enter experimentally under the maintainer exception:
three gate ties, one gate regression, and one incomplete run.
Gate review remained pending for the direction, implementation, and
prototype rerun records.

### Follow-up: `skill-eval-design` repair experiment

The interrupted `skill-eval-design` final was repeated as a separate
preregistered experiment on a repaired oracle ([addendum 3](ui-delivery-round2/PREREG-addendum-3.md);
[record](ui-delivery-oracle-repair.md)). Same runner bytes, models, replicates,
and decision rule. The Haiku gate tied, so the strong model did not run and the
skill stays experimental under its maintainer exception.

| `claude-haiku-5.5` gate | Baseline → candidate | + / − | W/L/T | Sign p | Voids | Credits | Result |
|---|---:|---:|---:|---:|---:|---:|---|
| `skill-eval-design` (repair experiment) | 38/72 (52.78%) → 38/72 (52.78%) | 8 / 8 | 5/3/4 | 0.7266 | 0 | 8.0282835 | Tie |

### Round 3: long-form development only

A longer-task comparison of five skills was stopped by the maintainer after its
development phase: no final request, skill edit, promotion, or approval. Development
baselines were near ceiling, so finals were likely to tie; all ten first suite
reviews were NO-GO. See the [Round 3 record](ui-delivery-round3.md).

### Human review and costs

Cody-Sims reviewed the gate packets blind for `game-ui-design` (2 questions)
and `ui-design-review` (1 question). All choices were Pass. Because the
browser export file could not be retrieved, the maintainer entered the six
Pass/Fail choices directly and the coordinator recorded them in the standard
review-input format, bound to the sealed packet hashes.

Finals cost **202.718922 AI credits** for 314 verified requests:
54.264722 for Haiku (including the incomplete run and the rerun) and
148.4542 for Sol. The active Round 2 summary totals **223.5912965 credits**
for 476 requests including development. Adding the archived first Haiku
dev pass (54 requests, 11.494341 credits) gives **235.0856375 credits**
for 530 Round 2 comparison requests, excluding separate envelope probes.
Development accounts for 216 requests and 32.3667155 credits of that total.
Round 1 separately reports **70.412 credits**.

### Limits

The replies were text-only, with skill content supplied inline. The
comparison did not test native skill selection, progressive disclosure,
browser, device, or engine execution. Each tier used one model instance,
with one reply per arm per replicate; 12 cases are four distinct tasks
times three replicates, not 12 independent task designs. Several baselines
were near ceiling. Blind review used one reviewer. Strong-model results
are advisory, not contribution snippets. The framing defense covers
accidental slips, not all modified or look-alike markers. Role screening
is heuristic, and concurrent same-user tampering is out of scope. The
runner and evidence tools are not part of this repository.
