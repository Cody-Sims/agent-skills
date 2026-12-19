---
name: ui-design-system
description: "Defines or repairs a UI design system and DESIGN.md from actual tokens and components. Use when standardizing color, typography, spacing, breakpoints, or HUD theme roles across screens, or adding token drift checks; not for styling one screen or choosing a new brand."
license: MIT
metadata:
  version: "1.0.0"
  author: "Cody-Sims"
  tier: experimental
---

# UI Design System

Turn an existing visual system into an actionable, verifiable contract. Use
one canonical implementation source per token, with documented platform
adaptations rather than a second list of values to maintain.

## Workflow

1. **Inventory before standardizing.** Read scoped instructions, current design
   records, token definitions, shared components, and representative screens or
   scenes. Trace appearance and interaction states to their implementation
   sources. Record contradictions with examples. If the interface has no clear
   system, describe what is observed and propose decisions for approval rather
   than presenting an invented palette as existing policy. Trace a value from
   its role through aliases and scoped overrides to actual consumers. Flag
   missing, cyclic, or type-incompatible mappings; a plausible fallback or
   matching value elsewhere is not proof of the canonical source.
2. **Define roles and ownership.** Map reusable roles for color, type, space,
   surfaces, motion, and state. Distinguish primitives from semantic roles
   (`ink-700` versus `text-muted`) and components. Record which roles vary by
   theme, platform, input, text setting, or gameplay state. Document units:
   CSS pixels, engine reference coordinates, and display pixels are not
   interchangeable. Prefer the existing stack's theming pipeline.
3. **Write a contract, not a duplicate implementation.** Extend the repository's
   established design record or start from the [contract template](assets/DESIGN.md).
   Link real relative paths and cite applicable standards. Include state,
   focus, motion, contrast, localization, and verification rules with named
   exceptions. When shared rules differ by surface, define the scoped override
   and who owns it; do not overwrite a local engine or platform decision.
   Record override precedence and whether a role is shared or merely analogous
   across platforms. Examples must preserve intentionally distinct units,
   accessibility profiles, and theme-specific states.
4. **Prevent new drift.** Measure a repeatable baseline for rule-scoped legacy
   violations; introduce a report-only check, then a ratchet once false
   positives are understood. Track violation identities and scopes, not just
   totals that permit trading one regression for another. Exercise an
   introduced violation and an allowed value. Give every legacy exception a
   rule, stable consumer or scope, owner, and removal condition. Moving a
   violation to a new consumer is drift even when its value is unchanged and
   the count stays flat. Do not normalize a baseline after a failure or
   refactor unrelated components to make the scan green.
5. **Check the join.** Verify that named tokens, components, and test commands
   exist; sample their effective values in applicable themes and engine
   profiles. Distinguish documented, enforced, and not yet verified rules.

## Stop and output

Return the contract, implementation-source map, intentional platform
differences, and any verified drift gate or proposed rollout. When a caller
supplies a deliverable schema, follow its keys and value types before using this
template: return a requested single identifier as a scalar, not a wrapper or
expanded record. Before handoff, check that the serialized artifact preserves
both the technical decision and the caller's required representation. Stop
before brand changes, unrelated migrations, or policy enforcement that were not
requested.
