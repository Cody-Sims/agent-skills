---
name: ui-prototype-exploration
description: "Compares structurally distinct interactive prototypes for web screens or game UI journeys and preserves the approved design in production. Use when exploring clickable layouts, navigation, or playable menu flows before choosing what to build; not for a direction brief alone, a static HTML overview, or runtime regression testing."
license: MIT
metadata:
  version: "1.1.0"
  author: "Cody-Sims"
  tier: "experimental"
---

# UI Prototype Exploration

## Contract

Inputs: UI goal, existing design contract, in-scope journey, and target display
and input profiles. Output: comparable interactive variants, an approved
converged target, and a parity handoff across the relevant journey. An
interactive web prototype can use an HTML switcher; a game prototype may
simulate UI in HTML or use a safe, existing engine sandbox. A simulation
does not prove engine behavior.

## Workflow

1. **Diverge structurally.**
   - Inspect existing sizing, typography, spacing, theme tokens, and
     interaction conventions. Map entry, decisions, success, and key recovery
     states; do not prototype only page one of a multi-screen request.
   - Write the expected transitions before building variants. For each, name
     the entry state, what a confirm commits, what cancel restores, and how
     invalid or unavailable choices recover. Use the same tasks and outcome
     criteria in every variant so different visuals cannot hide a missing path.
   - Separate authoritative, committed, and tentative state. Declare which
     events may change each and which effects must survive navigation. Back,
     close, cancel, and recovery may discard tentative state but must not
     advance, rewind, or silently replay an authoritative or committed change.
     Replay every reachable branch, including exit after success, and check
     these invariants before sharing each variant.
   - Read [the prototype parity checklist](references/prototype-parity-checklist.md)
     for structural differentiation criteria and switcher layout rules.
   - Build the number of genuinely distinct interactive options the requester
     and review format require, in isolated scratch space; use three to five
     only when no count is specified. Hold the agreed starting state, real
     tasks, content, outcome criteria, and constraints constant while changing
     layout, navigation, hierarchy, or interaction model. When the initial
     state is not specified, state the assumption and keep any optional
     lead-in separate from the main review entry. For games, prototype player
     actions and state transitions without importing a new project for mockups.
   - Reject cosmetic-only variants: color palette, font, or border swaps on the
     same layout never count as distinct directions.
   - Populate realistic mocked domain data and start points. Include relevant
     long text, blocked actions, cancel, retry, and focus or back behavior.
     For decisions with lasting effects, show a preview before acceptance.
     Keep tentative state separate from applied state; back, cancellation,
     and failure must not accidentally commit the preview.
   - Provide an `index.html` switcher for web, or equivalent test-scene selector
     and start instructions for engine prototypes. Show the complete in-scope
     flow and concrete tradeoffs. Label simulated inputs and unsupported
     states. Stop for selection before editing production code.
2. **Converge, hybridize, and clean up.**
   - Combine user-selected strengths across directions cleanly into one target
     prototype, reconciling layout, spacing, and interaction seams instead of
     stapling conflicting patterns together.
   - Confirm explicit approval of the chosen or hybridized target prototype
     before starting production implementation. Record which variant and
     revision was approved and which behavior is still undecided. A review of
     one state is not approval for unreviewed changes to the rest of the flow.
   - Remove only owned superseded scratch prototypes before implementation so
     discarded exploration cannot leak into production commits.
3. **Production implementation parity gate.**
   - When implementation is authorized, preserve the approved layout,
     hierarchy, density, display adaptations, and interactive paths with
     canonical components and tokens. Do not silently flatten states.
   - Re-check [the prototype parity checklist](references/prototype-parity-checklist.md)
     against the production implementation before claiming parity.
   - Hand off to `browser-ui-verification` for DOM parity at desktop and mobile
     sizes or `game-ui-verification` for build/scene frames and input traces.
     Use both where production contains both surfaces. Record approved
     deviations; visual similarity alone does not prove interaction parity.
   - Remove remaining temporary prototype artifacts once parity is verified,
     unless the requester explicitly asks to keep them.

## Stop and output

At exploration, deliver the variant entry points and comparison, then wait
for explicit selection. At convergence or authorized implementation, report
the approved target, cleanup, parity handoff with the journey and conditions,
and any remaining deltas. Route requirements, direction briefs, static
overviews, and verification-only requests to their dedicated skills. Deliver
the requested artifact through the specified mechanism and check that it is
present, complete, and readable in the required format before claiming
delivery. A copy in prose is not the artifact; if delivery cannot be confirmed,
say so.
