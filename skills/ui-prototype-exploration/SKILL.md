---
name: ui-prototype-exploration
description: "Explores structurally distinct interactive HTML UI prototypes before coding, hybridizes selected directions, and enforces production visual parity. Use when designing new screens, layouts, navigation models, or UX flows; not for functional specifications (requirements-and-spec-writing), static plan or audit HTML briefings (visual-html-briefing), or automated browser regression testing alone (browser-ui-verification)."
license: MIT
metadata:
  version: "1.0.0"
  author: "Cody-Sims"
  tier: "experimental"
---

# UI Prototype Exploration

## Contract

Inputs: target UI problem or screen goal, existing app theme/sizing conventions,
and target viewports (desktop and mobile).
Output: structurally distinct interactive HTML prototypes with a switcher index,
a clean converged hybrid prototype on selection, and a visual parity handoff
when implementing production code. This skill does not write functional
specifications (`requirements-and-spec-writing`), produce static plan/audit
HTML briefings (`visual-html-briefing`), or replace automated browser testing
alone (`browser-ui-verification`).

## Workflow

1. **Diverge structurally.**
   - Inspect existing app sizing, typography, spacing, theme tokens, and
     interaction conventions so prototypes fit the target product.
   - Read [the prototype parity checklist](references/prototype-parity-checklist.md)
     for structural differentiation criteria and switcher layout rules.
   - Build 3-5 genuinely distinct interactive HTML prototypes in an isolated
     scratch directory (for example `prototypes/<feature>/`) that vary layout
     topology, navigation model, and information hierarchy.
   - Reject cosmetic-only variants: color palette, font, or border swaps on the
     same layout never count as distinct directions.
   - Populate realistic mocked domain data (including long strings, empty,
     loading, and error states) with working interactions (tabs, filters,
     drawers, modals) across desktop and mobile viewports.
   - Provide a simple switcher `index.html` for side-by-side direction review
     with concise structural tradeoff notes. Stop for selection before editing
     production code.
2. **Converge, hybridize, and clean up.**
   - Combine user-selected strengths across directions cleanly into one target
     prototype, reconciling layout, spacing, and interaction seams instead of
     stapling conflicting patterns together.
   - Confirm explicit approval of the chosen or hybridized target prototype
     before starting production implementation.
   - Remove all superseded scratch prototypes before implementation so discarded
     exploration files cannot leak into production commits.
3. **Production implementation parity gate.**
   - Implement the approved prototype in production code while preserving its
     layout geometry, information hierarchy, visual density, responsive
     breakpoints, and interactive behaviors; do not silently flatten states.
   - Re-check [the prototype parity checklist](references/prototype-parity-checklist.md)
     against the production implementation before claiming parity.
   - Hand off to `browser-ui-verification` for side-by-side desktop and mobile
     screenshot parity checks against the approved prototype before claiming
     completion.
   - Remove remaining temporary prototype artifacts once parity is verified,
     unless the requester explicitly asks to keep them.

## Stop and output

At exploration, stop after delivering the scratch directory, switcher
`index.html`, and structural comparison of the 3-5 directions; wait for explicit
selection before coding. At convergence or implementation, report the chosen
target direction, deleted superseded scratch files, parity checklist results,
and the `browser-ui-verification` desktop/mobile verification handoff or
remaining visual deltas.
