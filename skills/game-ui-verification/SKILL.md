---
name: game-ui-verification
description: "Verifies rendered game UI in a running build or play session across scenes, displays, and supported inputs. Use when playtesting HUD clipping, controller focus, menu transitions, safe areas, or accessibility options in Unity, Phaser, or another game; not for DOM-only checks or gameplay balance."
license: MIT
compatibility: "Requires a runnable game target (editor play session, local build, or deployed game fixture) and authorized input and frame-capture tooling for the claimed profiles."
metadata:
  version: "1.0.0"
  author: "Cody-Sims"
  tier: experimental
---

# Game UI Verification

Collect runtime evidence for a game HUD, menus, or other rendered game UI.
Treat browser-host UI as a separate surface: a passing DOM audit proves
nothing about a canvas display list or player input graph.

## Workflow

1. **Bind the target.** Record revision, engine/build, device or emulator,
   scene or checkpoint, input, and fixture data. Verify the supported launch
   path and tool readiness. Use isolated synthetic saves and accounts, not
   personal profiles. Follow local editor, worktree, and resource limits;
   never open or import another task's project. Mark an unavailable required
   target unverified and continue independent cells. Record the affected cell,
   the missing prerequisite, and the independent cells that remain actionable in
   the requested deliverable, populating any machine-readable list for
   independent work as well as the handoff summary. Keep editor, emulated,
   physical-device, and HTML host evidence separate. A capture or trace is
   current only for its matched build, input path, state, and render profile.
2. **Build a risk-based matrix.** Reproduce the report before the fix when
   feasible. Then cover affected scenes and transitions across representative
   display sizes/aspects, safe insets, inputs, locale/text scale, HUD and
   accessibility settings. Include a realistic hardest combination, such
   as longest caption plus touch controls at the narrowest supported display.
   Use the [runtime matrix and engine adapters](references/runtime-matrix.md).
3. **Drive actions, then inspect state and pixels.** Use the supported input
   path where available; direct scene mutation or simulated input is not
   evidence of physical device behavior. Check focus reachability and
   restoration, correct glyph changes, modal input consumption, actual hit
   regions, and text or HUD bounds against the effective visible area.
   Inspect captured frames from representative play as well as still menus.
   Where motion, latency, or live feedback matters, exercise it over time.
   Capture initial state, action, and resulting state separately. A direct
   state mutation cannot prove reachability, and an injected event cannot
   clear a physical-device disconnect or reconnect defect.
4. **Separate deterministic regressions from visual judgment.** Seed data and
   scene, wait for an explicit settled state, fix capture conditions, and keep
   captures with the reference they were compared against. Record engine
   logs and each comparison or other measured invariant. Reject stale or
   mismatched captures as closure, even when they look correct. Inspect every
   saved frame used as evidence; never adopt changed goldens without review.
5. **Route failures and clean up.** Report reproducible defects to the owner
   without editing gameplay or release data. An authorized coordinator
   repairs and reruns the original and affected cells; a verification-only
   worker stays read-only. Close only owned processes and remove owned scratch
   captures and synthetic state unless retained for review.

## Stop and output

Report tested revision and profiles, input and rendering evidence, logs,
comparison outcomes, known limitations, and uncovered cells. Label editor,
emulator, simulated input, and hardware evidence separately. A screenshot,
PlayMode result, or host-page pass alone is not gameplay UI readiness. When the
requester specifies an output file, format, schema, or destination, deliver
exactly that, confirm it is present and parses as required before claiming
completion, and do not substitute prose.
