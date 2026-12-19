---
name: ui-implementation-standards
description: "Builds or repairs UI components against a design contract and fixes shared layout or component regressions across affected states. Use when implementing approved website, app, or game UI or fixing a repeated interface defect; not for planning game controls, running verification alone, or design critique."
license: MIT
metadata:
  version: "1.0.0"
  author: "Cody-Sims"
  tier: experimental
---

# UI Implementation Standards

Implement approved UI behavior and repair shared defect classes without
inventing a new design system. Read scoped instructions, the approved design
or reproduction, and the actual token and component sources first.

## Workflow

1. **Define the changed states.** Record affected routes or scenes, entry and
   exit paths, supported inputs, and relevant failure or recovery states.
   Preserve existing interaction, labels, and visual identity unless the
   request changes them. Resolve material conflicts between decision records
   and implementation rather than guessing which is authoritative.
2. **For a defect, reproduce and enumerate its class.** Match the reported
   viewport or resolution, engine, input, theme, zoom or text scale, and
   content state before editing. Record expected and observed behavior, then
   identify the shared mechanism. Find every in-scope consumer of the same
   primitive, variant, or assumption; include hidden or conditional states.
   Distinguish same-cause instances from unrelated visual similarities. Trace
   the visible symptom through the owning constraint and its overrides, not
   just a shared class name. Keep a negative control that should retain its
   existing behavior, such as an intentionally scrollable data grid. For every
   in-scope instance, record what mounts it, which source and overrides
   actually take effect, and what the user can perceive in each affected mode.
   Include conditionally mounted instances even if another instance looks
   identical.
3. **Fix at the narrowest shared seam.** Use existing primitives and semantic
   tokens. Add a scoped branch only when an instance has genuinely different
   behavior. For web controls, prefer native semantics, meaningful names,
   keyboard access, and visible, unobscured focus. For games, preserve the
   declared focus graph, input action routing, layout bounds, and modal
   behavior; follow local engine conventions. Fix the cause at that seam,
   preserving explicit empty, pending, and error states rather than converting
   them to a generic fallback. Use the
   [state and regression checklist](references/state-and-regression.md).
4. **Prove the class, not the first instance.** Capture the original failing
   condition or red regression and exercise each known affected consumer at
   a relevant condition. Group instances only if they share the same tested
   mechanism and configuration; state the basis and name coverage gaps.
   Report expected versus observed outcome per consumer and condition, not
   just that the shared change landed. Check exceptions and an unaffected
   path when a shared primitive changes. Verify source binding and the rendered
   or perceivable cue separately; a correct token, configuration value, or
   metadata label is not evidence that the required cue is available. When
   changing shared behavior, test inherited defaults independently of
   overrides, then exercise each effective override. Fix the common default
   when the requirement is common; retain a local override only for a
   documented exception. If the default cannot be exercised with the supplied
   evidence, report that gap rather than equating a passing override with a
   repaired shared rule.
   Do not hide clipping with overflow rules, remove focus indicators, or
   reset a visual baseline just to clear a failing gate.
5. **Hand off to the correct runtime verifier.** Use `browser-ui-verification`
   for DOM interfaces, `game-ui-verification` for engine-rendered HUD and
   game menus, and both for affected hybrid surfaces. Supply the pre-change
   condition, revision, matrix, and intended visual delta. In an authorized
   repair, resolve in-scope findings and recapture before declaring the class
   fixed. Separate blocked cells and other observed issues from passes.

## Stop and output

Report the shared change, consumers and states covered, regression and
runtime evidence, and any remaining issues with their scope. No build-only
or screenshot-only readiness claim. When the requester specifies an output
artifact, edit set, or file format, deliver exactly that and confirm it is
present and readable before claiming completion; a prose description is not
delivery.
