# Game UI runtime evidence

Use this reference for an engine-rendered surface. Select representative cells
from supported profiles, then add combinations implicated in the defect.
Document unsupported or blocked combinations instead of treating them as passes.

| Axis | Examples | Evidence |
|---|---|---|
| Journey | First launch, settings, play, inventory, pause, recovery, scene change | Checkpoint ID, expected destination, before/after state |
| Display | Narrow phone/window, typical monitor, wide screen or TV, supported safe insets | Actual render size, scaling mode, safe region, capture |
| Input | Keyboard, controller digital navigation, touch, reconnect, remapped action | Action trace, focused control, glyph, hit test |
| Accessibility | Maximum supported UI or text scale, long or RTL locale, captions, reduced motion, contrast or narration mode | Effective settings, measured text bounds, inspected output, intervention limits |
| Background | Bright or busy gameplay, dark scene, HUD plus overlay or subtitle | Frames at representative moments and overlap results |

## Engine probes

- **Phaser or another canvas engine:** Browser automation may launch and
  drive the game. Use a test-side scene snapshot or debug adapter to walk
  nested active display containers and applicable input targets. Compare
  transformed bounds in the same viewport coordinates, accounting for camera,
  scroll, scale, clipping masks, and parent visibility. Check actual text
  metrics and hit areas, not character count or only DOM/canvas dimensions.
  Confirm key results with inspected frames. Separately test any HTML overlay.
- **Unity:** Follow repository-local rules for UI toolkit, scaling, and tests.
  Existing PlayMode or player harnesses can inspect active visual hierarchy,
  projected screen or panel bounds, input selection, and transitions. Sample
  the effective render size and safe area. Obtain matching player frames for
  visual claims; inspector and editor results do not prove shipped platform
  output. Do not start a fresh import just to replace unavailable fixtures.
- **Other engines:** Adapt the same scene/input/bounds contract to existing
  inspection tools. Do not add shipping debug endpoints, change production
  saves, or install a new engine integration merely to get a pass.

## Evidence row

Record `revision | engine/build | scene + checkpoint | render profile |
input + action sequence | effective settings | expected vs observed |
measurements/logs | capture + comparison | status`.

For every requested comparison, including controls, state the expected
threshold, the measured observation, and the resulting supported, contradicted,
or unverified decision. A correct measurement is not a verdict. Do not combine
disconnected visible intervals, and do not infer a separate unobserved
mechanism from a visually identical result.

Fix random seed, locale, render setup, and camera for screenshot comparisons;
keep timing and content deterministic without disabling the behavior being
verified. Use separate ordered action traces for focus, device changes, and
persistence. If no comparable baseline exists, label an inspected capture
as a capture, not a regression comparison.
