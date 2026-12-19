---
name: browser-ui-verification
description: "Verifies rendered websites and browser DOM interfaces across routes, states, and display profiles. Use when running live visual UAT, checking mobile overflow, browser accessibility or telemetry, or comparing screenshots; not for canvas or engine UI playtesting, implementation, design critique, or backend tests."
license: MIT
compatibility: "Requires headless browser automation (for example, Playwright or an equivalent browser inspection tool) and live services for each check; unavailable prerequisites block the checks that depend on them."
metadata:
  version: "1.1.0"
  author: "Cody-Sims"
  tier: "experimental"
---

# Browser UI Verification

Verify rendered web UI behavior in a live browser before claiming visual or
interactive readiness. Scope is browser-evidence gathering only, not feature
implementation, unit testing, or general CLI completion checks.
For an enclosing implement-and-verify request, this is a verification phase,
not permission to stop before implementation or after discovering a defect.

## Procedure

1. **Verify target and service readiness.** Confirm the target URL, active
   branch or revision, and browser engine/version. Check the frontend and the
   backend endpoints each route or state depends on before verifying it.
   Continue ready checks when a route-specific prerequisite is unavailable.
   Stop if shared browser tooling or another missing prerequisite prevents all
   checks. Never report a visual pass without live capture. Per cell, match the
   evidence to the revision, state, browser and profile before treating it as
   current. A fresh capture can supersede an older failure only if it exercises
   the same defect condition.
2. **Enforce account and session hygiene.** Use synthetic or test accounts in
   isolated disposable browser contexts only. Never use real user credentials,
   production accounts, or logged-in personal browser profiles. Default to
   read-only verification unless a test fixture explicitly authorizes writes.
3. **Reproduce the condition and sweep its class.** Match the reported route,
   state, browser, viewport, theme, text scale or zoom, and data. Inventory
   affected instances and exercise the reported condition on each known
   affected instance. Compare representative desktop and mobile cells plus
   any other implicated narrow width, enlarged text, theme, or engine.
   Record uncovered cells instead of assuming parity. Read the
   [UAT checklist](references/uat-checklist.md) for local clipping, cross-browser
   coverage, accessibility, and capture rules. Do not rely only on document
   width: a clipped child may leave the root scrollbar unchanged. For clipped
   text and controls distinguish unreachable content from deliberately
   scrollable content that remains reachable by the supported input.
4. **Capture runtime and accessibility evidence.** Attach listeners before
   navigation. Record console errors, uncaught exceptions, failed responses
   and unexpected request failures. Test actual keyboard action and focus
   transitions; use the repository's accessibility automation where available
   and say what still needs manual or assistive-technology testing. Canvas
   and engine controls need `game-ui-verification` in addition to DOM checks.
5. **Inspect and compare.** Directly examine every captured screenshot with
   multimodal visual review. Compare matched before/after, approved prototype,
   or pinned baseline states when applicable. Distinguish an inspected capture
   from a visual diff; never approve a new golden merely to clear a failure.
   Record a witnessed defect as failed, a missing prerequisite as blocked, and
   an omitted check as not run. A pass of another engine, route, or input does
   not clear any of those statuses.
6. **Route failures without a false pass.** For authorized implement-and-verify
   work, return reproducible defects to the execution coordinator for repair,
   then recapture and inspect the original condition and affected instances
   after the final change. A verification-only worker reports without editing.
   For missing tooling or services, try documented authorized setup or startup;
   if still unavailable, block the affected check and dependent readiness claim,
   not independent checks. Never bypass credentials, isolation, or access limits.
7. **Clean up scratch artifacts.** Delete temporary screenshots, traces, and
   downloaded files before finishing unless explicitly requested as review or
   pull-request artifacts. Retain evidence needed for an active repair/recheck
   until that cycle ends; stop owned temporary services and browser contexts,
   not pre-existing services.

## Evidence boundaries

- Passing unit tests, type checks, or static code inspection do not prove
  rendered layout, console health, network behavior, or cross-browser parity.
- Saving a screenshot file without visually inspecting it is not visual
  verification.
- No accessibility tool result, single browser engine, or DOM-only check can
  prove complete accessibility, browser parity, or canvas/engine readiness.
- Unrelated known issues and blocked cells are not clean results; name their
  scope while continuing independent checks.
- An unavailable browser runtime or unreachable backend is a blocked check, not
  a pass or a confirmed UI defect.

## Output

Report URL and revision, per-cell conditions and results, console/network and
accessibility telemetry, inspected comparisons or their absence, reproducible
findings, coverage gaps, and artifact cleanup. Bind any retained evidence to
the current revision and tested state; later relevant edits invalidate it.
When the caller requires a structured artifact, deliver it through the
requested mechanism at the requested destination, and confirm it is present and
readable in the required format before claiming completion. A prose copy does
not substitute for the artifact; if delivery cannot be confirmed, say so.
