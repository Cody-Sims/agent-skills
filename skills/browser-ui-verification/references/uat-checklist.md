# Browser UI Verification UAT Checklist

Structured checks for multi-route visual UAT sweeps, mobile horizontal-overflow
audits, runtime telemetry capture, and prototype-parity comparisons. Load only
when conducting a multi-route sweep, mobile layout check, or parity review.

## Contents

- [Pre-flight readiness](#pre-flight-readiness)
- [Viewport and responsive layout sweep](#viewport-and-responsive-layout-sweep)
- [Runtime telemetry and accessibility](#runtime-telemetry-and-accessibility)
- [Screenshot inspection and prototype parity](#screenshot-inspection-and-prototype-parity)
- [Account, profile, and artifact hygiene](#account-profile-and-artifact-hygiene)
- [Defect and evidence summary format](#defect-and-evidence-summary-format)

## Pre-flight readiness

- Confirm the exact target URL, running branch or build revision, and whether
  assets are built from current source.
- For each route or state, probe its frontend document and any required backend
  health or data endpoints before verifying it.
- Record browser engine and version (for example, Chromium, WebKit/Safari, or
  Firefox) when browser-specific rendering is in scope.
- If a service or fixture is unavailable, mark the dependent checks **blocked**
  and continue checks whose prerequisites are ready. Withhold an overall pass
  when any required check is blocked. Stop the sweep only when a shared
  prerequisite, such as browser tooling or driver access, prevents every check.
  Never substitute unit tests or static source review for live browser evidence.

## Viewport and responsive layout sweep

Match the original report first. List routes and interactive states sharing
the affected component, then select mandatory and representative cells:
route/state, engine, viewport, theme, text size or zoom, and relevant input,
locale, or reduced-motion settings. Use repository targets or desktop
(`1440x900`) and mobile (`390x844`) as a starting point. For reflow or text
resize coverage, exercise the required narrow CSS viewport (such as `320px`)
and real text enlargement or zoom (such as 200% for a resize check) separately
as applicable. Device pixel ratio is not text enlargement. Record chosen
extremes, omissions, and why; do not imply a full Cartesian sweep.

- **Horizontal overflow:** Evaluate
  `document.documentElement.scrollWidth > document.documentElement.clientWidth`
  after initial load and after opening menus, filters, tables, or modals.
  Also inspect visible affected text and controls locally: compare their
  rendered boxes with the visible viewport and clipping ancestor chain.
  Detect text overflow and unreachable actions inside `overflow: hidden` or
  `overflow: clip` even when document width matches. Record the offender,
  effective clip, and reproduction, not every decorative off-screen element.
  Record deliberately scrollable regions by scope and check that all their
  content is reachable. List inaccessible iframe or shadow boundaries.
- **Vertical scrollability:** Confirm pages and scrollable panels scroll
  smoothly without locked body scroll after closing overlays, stuck scroll
  containers, or hidden footer controls.
- **Modals, drawers, and popovers:** Verify dialogs stay within the viewport,
  remain dismissible by button and Escape key, and do not clip action buttons
  or sticky headers.
- **Tap targets and spacing:** Measure actual hit areas and separation against
  the applicable policy, including any documented exceptions. Check occluded
  targets, not just bounding box size. A larger project touch target is not a
  universal accessibility minimum.
- **Dynamic states:** Cover empty, loading, populated, and error states where
  the change affects data rendering or form submission.

## Runtime telemetry and accessibility

Attach listeners before navigating so startup failures are not missed:

- **Console errors:** Capture `console` error events and distinguish new
  failures from known pre-existing warnings without hiding either.
- **Uncaught exceptions:** Capture `pageerror` / unhandled promise rejections
  with stack traces and triggering route/action.
- **Network health:** Record failed requests (`4xx`, `5xx`, CORS blocks,
  timeouts, or unexpected aborted fetches) with URL, status, and initiator.
- **DOM and accessibility basics:** Check keyboard tab order, visible focus
  indicators, form labels, image `alt` text, heading hierarchy, ARIA dialog
  semantics, and readable text/control contrast.
- **Contrast measurement:** When contrast depends on transparency, resolve the
  colors actually painted in the tested state: composite each background layer
  in paint order, then composite the foreground over the effective backdrop.
  Keep full precision until the ratio is calculated; do not round before
  comparing it with the threshold. Cross-check borderline values with a trusted
  calculator. If the effective colors are unavailable, record the measurement
  as unverified.
- **Accessibility tooling:** Run the configured automated checks on
  representative states, then test focus entry, trapping where required,
  dismissal, restoration, and keyboard activation manually or via real
  browser events. Test assistive technology where required; an axe result
  alone is not a conformance claim.
- **Cross-browser specifics:** Reproduce on the cited engine and device
  where required, or mark that coverage unverified. Distinguish emulation
  from Safari on an actual device. Target additional engines when support
  policy or a browser-specific behavior warrants it.

## Screenshot inspection and prototype parity

- Capture relevant full-page, viewport, or focused frames, including critical
  interactive states. Match conditions when comparing two versions.
- **Mandatory visual review:** Open and inspect every saved screenshot directly
  (multimodal review) before summarizing results. Never claim visual health from
  exit codes or file existence alone.
- **Visual defect check:** Inspect for overlapping text, truncated labels,
  misaligned grids, clipped buttons, broken images/icons, unreadable contrast,
  and unintended layout shifts.
- **Before/after and prototype parity:** When comparing against a baseline
  screenshot or approved prototype, verify visual hierarchy, spacing rhythm,
  component placement, typography scale, and responsive breakpoints side by
  side. List intentional deviations separately from regressions.
- **Automated baseline diff:** In the project's existing comparison harness,
  pin browser, platform, fonts, viewport, DPR, synthetic data, and relevant
  time or animation state. Wait for explicit UI and font readiness, not a
  blanket delay. Restrict masks to reviewed, irrelevant variability; never
  hide the protected UI region. Record expected, actual, and diff, or state
  that an inspected capture has no matching baseline. Update goldens only
  for independently reviewed intentional changes.

## Account, profile, and artifact hygiene

- Authenticate only with disposable synthetic or test accounts seeded for the
  verification environment.
- Launch isolated, ephemeral browser contexts. Never attach to or copy a
  personal logged-in browser profile, real user cookies, or production
  credentials.
- Keep verification read-only unless a local or staging test fixture explicitly
  authorizes state-mutating flows, and note any created test records.
- Remove temporary screenshots, HAR logs, videos, and traces before finishing
  unless the user explicitly requested retained review or PR artifacts. Verify
  the working tree contains no leftover scratch media.

## Defect and evidence summary format

Record concise, reproducible evidence for the handoff:

1. **Target:** URL, branch/commit, browser engine and version, and readiness
   probe status.
2. **Coverage:** Route/state, engine, viewport, theme, text/zoom, and input for
   each chosen cell. Record what passed, failed, was blocked, or was not run.
3. **Telemetry:** Counts and details of console errors, uncaught page errors,
   failed network requests, and accessibility issues.
4. **Visual review:** Closure of the original defect and related instances,
   captured/inspected/compared status, local and root overflow measurements,
   and parity findings with reproduction steps.
5. **Hygiene and gaps:** Synthetic account/context confirmation, scratch
   artifact cleanup status, and any blocked or unverified checks.
