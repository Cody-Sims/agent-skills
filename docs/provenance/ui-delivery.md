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

The local candidate records six new skills and two revisions at the
experimental tier. Structural checks and synthetic fixture routing establish
catalog integrity, not model adherence or UI quality uplift. New contribution
manifests intentionally leave comparison and exception unclaimed until genuine
paired runs and independent review are available. Earlier approval of the
browser and prototype skills does not attest their revised content.

For comparison, use no-skill baselines for new skills and exact prior skill
trees for revisions. Keep the model, task, fixtures, and assertion set matched.
Include a DOM flow, a canvas flow, and an engine player flow before making
claims about their respective surfaces; do not infer native game coverage
from a browser smoke test. Keep human decisions on design judgment and
destructive or write-capable rollout actions separate from evaluation output.
