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

Test each target route and interactive state at both desktop and mobile sizes
(recommended defaults: `1440x900` desktop and `390x844` mobile; add tablet or
narrow `320px` widths when requested):

- **Horizontal overflow:** Evaluate
  `document.documentElement.scrollWidth > document.documentElement.clientWidth`
  after initial load and after opening menus, filters, tables, or modals. Flag
  any overflowing element and its computed bounding box.
- **Vertical scrollability:** Confirm pages and scrollable panels scroll
  smoothly without locked body scroll after closing overlays, stuck scroll
  containers, or hidden footer controls.
- **Modals, drawers, and popovers:** Verify dialogs stay within the viewport,
  remain dismissible by button and Escape key, and do not clip action buttons
  or sticky headers.
- **Tap targets and spacing:** On mobile viewports, check interactive controls
  for crowded touch targets (minimum `44x44` CSS pixels or adequate spacing so
  adjacent actions do not overlap or mis-tap).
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
- **Cross-browser specifics:** When a defect is reported on a specific engine
  (for example, WebKit/Safari sticky positioning, viewport units, or date
  inputs), reproduce on that engine or explicitly mark engine coverage
  unverified.

## Screenshot inspection and prototype parity

- Capture full-page and above-the-fold screenshots for each verified route,
  viewport, and critical modal/error state.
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
2. **Coverage:** Routes, interactive states, and viewports (`1440x900`,
   `390x844`, etc.) verified.
3. **Telemetry:** Counts and details of console errors, uncaught page errors,
   failed network requests, and accessibility issues.
4. **Visual review:** Per-route screenshot inspection outcome, overflow
   measurements (`scrollWidth` vs `clientWidth`), and parity findings with
   reproduction steps.
5. **Hygiene and gaps:** Synthetic account/context confirmation, scratch
   artifact cleanup status, and any blocked or unverified checks.
