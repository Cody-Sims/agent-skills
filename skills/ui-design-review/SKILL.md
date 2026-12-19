---
name: ui-design-review
description: "Critiques rendered websites, apps, and game interfaces for clarity, hierarchy, craft, and task usability. Use when judging whether a screen makes sense, feels coherent, or meets its design goals; not for running UAT, reviewing code diffs, or editing the UI."
license: MIT
metadata:
  version: "1.0.0"
  author: "Cody-Sims"
  tier: experimental
---

# UI Design Review

Evaluate rendered UI from the user's or player's perspective. Review the
supplied evidence read-only. Report defects and uncertainty; do not implement
fixes or claim to have exercised interactions not covered by the evidence.

## Workflow

1. **Establish the bar.** Read the brief, design contract, target audience, and
   requested scope. Identify the target revision, screen or scene, viewport
   or platform, and states represented in screenshots, clips, and runtime
   traces. Separate current captures from approved references and earlier
   captures. Match a claim's exact state and revision before reconciling
   conflicting evidence. A newer capture of a different state cannot close an
   older defect; an approved design comparison is not a result for the current
   implementation. Shortfalls do not prevent review of independent evidence.
2. **Walk a realistic task.** Identify the first meaningful signal, probable
   next action, what will change, and how someone knows it worked or recovers
   if it fails. For games, consider attention split between play and HUD,
   input-glyph clarity, and whether help or settings are reachable in time.
   For websites, consider entry from a deep link, trust and cost clarity,
   scan order, and readable forms. Do not confuse reviewer inference with
   observed user behavior. Name what a person can see, what a trace actually
   shows they can do, and what cannot be inferred. A visible control does not
   establish focus, hit-testing, a completed transaction, or correct feedback.
   First decide whether the requested surface and state are actually
   represented in the evidence. If that view is absent, mark it unobserved. If
   a matching view is present but a required decision cue, prerequisite, or
   affordance is missing where it must be visible, report a visible brief gap
   and propose the smallest in-context repair. Do not use a later state or
   another audience's view to satisfy that requirement. Keep downstream task
   completion unverified until there is direct evidence.
3. **Score evidence, not polish alone.** Apply the
   [critique rubric](references/critique-rubric.md) per flow. Score observable
   coherence, distinctiveness, craft, and comprehension; mark interaction or
   accessibility claims unknown when telemetry or task evidence is absent.
   Tie each required finding to a visible region or event and its impact.
   Report preferences separately from violations of the stated contract.
4. **Prioritize a repair.** Distinguish blockers, material friction, and
   optional refinements. Recommend the smallest useful fix. Recommend a new
   direction only if the underlying hierarchy or interaction model fails the
   brief. For each unresolved issue, name the missing observation or acceptance
   check needed to close it. For high-stakes work, prefer an independent reviewer
   with the same evidence and scope. Stop at the agreed review bound or a
   genuine blocker; never equate a loop counter with acceptance.

## Stop and output

Return severity-ranked findings with scope, evidence, user impact, and
recommended change. Include contract deviations, verified positives, and
unknowns. Direct requests for fresh browser or game evidence to the matching
runtime verifier. A design review does not certify accessibility or merge readiness.
When the requester specifies a structured artifact, use the requested delivery
mechanism and exact destination before adding optional commentary. Verify that
every required artifact was delivered and parses as requested; if it is absent,
report that limitation rather than treating a prose version as delivery.
