---
name: game-ui-design
description: "Designs HUDs, menus, inventories, onboarding, and settings for games. Use when defining player flows, controller navigation, input prompts, safe areas, or game accessibility options in Unity, Phaser, or another engine; not for visual direction alone, engine setup, or running playtests."
license: MIT
metadata:
  version: "1.0.0"
  author: "Cody-Sims"
  tier: experimental
---

# Game UI Design

Design a game interface around what the player needs to notice, decide, and do
at each moment. Keep the player-facing contract independent of an engine's
current prefab hierarchy or input bindings.

## Workflow

1. **State the play context.** Read repository-local UI and input decisions,
   supported platforms and hardware, game rules, and existing menus. Identify
   audience, likely viewing distance, attention demands, and the supported
   display and input profiles. Distinguish screen-space, world-space, and
   HTML layers. Do not prescribe a scaler, text library, or engine migration
   when local decisions already define them.
2. **Allocate information by urgency.** Separate moment-to-moment HUD cues,
   contextual prompts, and lower-priority menu content. Reserve safe regions
   for subtitles, controls, and critical HUD elements; check against busy,
   bright, and dark scenes. Give critical cues a redundant label, shape,
   sound, or other appropriate channel rather than relying on color alone.
   Use style to support attention, not fight gameplay, and honor motion settings.
   Keep visual placement, focus order, and announcement order separate. Preserve
   any explicit local order across reflow or mirroring; use urgency to decide
   only the relationships the brief leaves open.
3. **Map the state and input graph.** For each interactive surface specify
   initial focus, directional neighbors, disabled or disappearing items,
   confirm, cancel/back, focus restoration, and input ownership through
   overlays. Use action names with device-appropriate glyphs and remappable
   bindings; define what happens on device swap or disconnect. Do not require
   a pointer to reach settings on a controller-supported platform. For each
   overlay specify the only layer that may consume an action, whether a choice
   commits or is discarded, and the deterministic enabled fallback if the
   original focus target disappeared. A device switch updates prompts and
   focus affordances; it must not replay the previous action or leak input to
   gameplay.
4. **Design the accessible first run and recovery paths.** Make relevant text
   scale, contrast, captions, motion, control, and narration settings
   discoverable before players need them. Specify defaults, persistence,
   conflict prevention, and alternatives to precise gestures or hold timing
   where applicable. Include safe-area, long localized text, and layout
   challenges in the [player-flow worksheet](assets/game-ui-flow.md). Keep
   previewed settings separate from applied settings and define what returns
   after a cancel, a scene change, and a restart.
5. **Handoff with observable examples.** Supply design priorities and valid
   transitions for a full representative journey, not isolated menus. Use
   `ui-prototype-exploration` for comparing alternative playable flows and
   `ui-implementation-standards` for implementation. Pass the profiles and
   expected states to `game-ui-verification`; an HTML mock or editor still
   does not verify actual input or runtime rendering.

## Stop and output

Return a player UI contract with display profiles, HUD priority, state and
input graph, accessibility decisions, and acceptance examples. Flag unsupported
platforms and unsettled choices. Do not alter gameplay rules, engine packages,
or assets unless separately requested. When the requester specifies an output
file, format, schema, or destination, deliver exactly that: preserve its root
fields, nesting, and value types, confirm it is present and parses as required
before claiming completion, and do not substitute prose. The worksheet is not
a replacement output schema.
