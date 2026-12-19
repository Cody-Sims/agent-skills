# Player UI flow

## Target profiles

| Profile | Display / safe area / text scale | Supported inputs | Scene or state |
|---|---|---|---|
| Baseline | | | |
| Smallest or farthest-view target | | | |
| Alternate ratio or inset profile | | | |

Record only supported combinations; include localization and relevant contrast,
caption, narration, and reduced-motion options.

## HUD and overlays

| Information | Needed when | Priority and channel | Protected region and collision behavior |
|---|---|---|---|
| | | | |

## Screen and input transitions

| State | Entry + initial focus | Move / confirm / cancel | Exit destination + focus restoration | Fallback if target vanishes or device changes |
|---|---|---|---|---|
| | | | | |

State which layer consumes input for a modal or pause overlay. Define how
prompts get the current action binding instead of hard-coding device labels.
For a nested overlay, keep lower layers from consuming the same event. Record
the route and fallback for a temporarily disabled, removed, or hidden target.
List what is only previewed, what is committed, and what cancel restores.

## Acceptance examples

- Reach accessibility settings from launch with each supported primary input.
- Exercise the core path and an interruption (device swap, disabled row,
  dismissal, or scene transition), then verify the next action is predictable.
- Protect the critical cue and action regions at the hardest supported display,
  content, and layout combination; confirm settings survive reentry.
- Record any deliberately unsupported states or device coverage still needed.
