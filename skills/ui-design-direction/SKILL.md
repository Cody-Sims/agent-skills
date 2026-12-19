---
name: ui-design-direction
description: "Develops a visual direction and experience brief for a website, app, or game interface. Use when choosing a look and feel, setting visual hierarchy or art direction, or redesigning a surface; not for comparing interactive prototypes, specifying game input flows, or reviewing rendered work."
license: MIT
metadata:
  version: "1.0.0"
  author: "Cody-Sims"
  tier: experimental
---

# UI Design Direction

Define what an interface should communicate and how it should feel before
committing to a layout or writing production code.

## Workflow

1. **Ground the brief.** Identify the audience, moment of use, primary task,
   real content, target surfaces, and constraints. Read the applicable design
   contract and inspect representative current screens. Mark assumptions; ask
   only when a consequential brand or task decision cannot be inferred. Classify
   the work as preserve, evolve, or redesign. Do not silently turn a polish
   request into a rebrand. Separate observed facts, proposed copy, and unknowns:
   missing availability, terms, or costs are not a zero, an estimate, or a
   promise. If a necessary fact is unknown, make it visible and specify what can
   still proceed without turning a preview into a commitment.
2. **Map the journey.** List entry points, screens, decisions, feedback, and
   recovery. For each screen state what someone needs to notice, understand,
   and do next. Include preview, back, cancel, or undo where a choice has
   lasting effects. Name the action and its consequence in audience language.
   Tie each consequential action to the information it requires before the
   decision, the feedback after it, and the recovery path if it cannot proceed.
   Revisit direct entry and return paths rather than assuming every visitor
   started at the first page.
   For games, distinguish what a player needs mid-play from what can wait for
   pause or a menu; use `game-ui-design` for the input and state model.
3. **Extract principles from references.** Note which pattern works, for whom,
   under what constraints, and how to adapt it. Borrow techniques, not
   distinctive layouts, branded assets, or copy. Compare with the existing
   product before adding a new visual convention.
4. **Commit to a direction.** Specify the dominant visual idea, reading order,
   type roles, color and imagery roles, density, and what motion communicates.
   Treat feasibility as a gate before ranking directions: for each required use
   state, check together that the layout physically fits, every time-critical
   cue is available at the same moment, and the next action is possible through
   an allowed input. Reject a direction that fails any gate even if it fits
   visually, and recheck all gates when constraints change.
   Show why the first impression fits the subject and priority task. Check the
   lowest-density and crowded cases with real or representative content.
   Repeated cards, decoration, and animation must earn their place; none is
   inherently required or forbidden.
5. **Make the trade-offs reviewable.** Use the [brief template](assets/direction-brief.md).
   Resolve the direction before production edits. Use `ui-prototype-exploration`
   to compare different structures, not to decide the brief again. Keep
   persuasion truthful: visible terms and costs, no fabricated scarcity,
   disguised opt-outs, or coercive defaults. State what would falsify the
   direction, such as a first-time visitor unable to explain the price or a
   player overlooking a time-sensitive HUD cue. Keep design judgment and
   user-research findings separate.

## Stop and output

Return a direction brief with the journey, visual and copy choices, references
and rationale, assumptions, and design acceptance criteria. Stop at the brief
unless prototyping or implementation is separately in scope. Do not treat
proposed wording or layout as user-validated. When the requester specifies an
output file, format, schema, or destination, deliver exactly that, confirm it
is present and parses as required before claiming completion, and do not
substitute prose.
