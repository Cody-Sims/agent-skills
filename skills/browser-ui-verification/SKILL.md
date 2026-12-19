---
name: browser-ui-verification
description: "Verifies rendered web interfaces in a live browser across desktop and mobile viewports, capturing runtime telemetry and inspecting screenshots for layout and visual defects. Use when running visual UAT, checking responsive overflow, console or network errors, accessibility, or prototype parity; not for backend-only unit tests, frontend feature implementation, or general CLI completion checks."
license: MIT
compatibility: "Requires headless browser automation (for example, Playwright or an equivalent browser inspection tool) and live services for each check; unavailable prerequisites block the checks that depend on them."
metadata:
  version: "1.0.2"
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
   checks. Never report a visual pass without live capture.
2. **Enforce account and session hygiene.** Use synthetic or test accounts in
   isolated disposable browser contexts only. Never use real user credentials,
   production accounts, or logged-in personal browser profiles. Default to
   read-only verification unless a test fixture explicitly authorizes writes.
3. **Run desktop and mobile viewport sweeps.** Exercise target routes and key
   interactive states at representative desktop (for example, 1440x900) and
   mobile (for example, 390x844) viewports. Measure horizontal overflow
   (`document.documentElement.scrollWidth > document.documentElement.clientWidth`),
   scrollability, clipped modals or drawers, keyboard focus/accessibility
   regressions, and tap-target crowding. Read the
   [UAT checklist](references/uat-checklist.md) for structured multi-route UAT
   sweeps, mobile overflow checks, and prototype-parity comparisons.
4. **Capture runtime telemetry.** Record browser console errors, uncaught page
   errors, failed network requests (4xx, 5xx, or aborted calls), and DOM or
   accessibility failures alongside viewport screenshots and browser/version
   metadata.
5. **Inspect every captured screenshot.** Directly examine each captured image
   with multimodal visual review rather than merely saving files to disk.
   Compare before/after states or prototype-parity views when applicable, and
   record concrete defects (clipping, overlap, broken layout, contrast, missing
   assets) with route, viewport, and reproduction steps.
6. **Route failures without a false pass.** For authorized implement-and-verify
   work, return reproducible defects to the execution coordinator for repair,
   then recapture and inspect affected routes, states, and viewports after the
   final change. A verification-only worker reports findings without editing.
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
- An unavailable browser runtime or unreachable backend is a blocked check, not
  a pass or a confirmed UI defect.

## Output

Report the verified URL and revision, browser engine/version, viewports and
routes checked, console/network/accessibility telemetry summary, visually
inspected findings (or confirmed clean state) with reproduction steps, artifact
cleanup status, and any blocked or unverified prerequisites.
