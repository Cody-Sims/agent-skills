# Prototype Differentiation and Parity Checklist

Use this reference when authoring divergent HTML prototypes, structuring the
review switcher, or verifying visual parity between an approved prototype and
production code.

## Contents

- [Structural differentiation criteria](#structural-differentiation-criteria)
- [Fidelity and switcher index layout](#fidelity-and-switcher-index-layout)
- [Convergence, hybridization, and cleanup](#convergence-hybridization-and-cleanup)
- [Production parity rubric and handoff](#production-parity-rubric-and-handoff)

## Structural differentiation criteria

Each of the 3-5 prototypes must differ on at least two structural axes, not
surface styling.

| Axis | Valid structural divergence examples | Invalid cosmetic-only swap |
|---|---|---|
| Layout topology | Split master-detail vs. multi-column board vs. focused single-column canvas | Same columns with different card radii or shadows |
| Navigation model | Left rail vs. top segmented tabs vs. command-palette + breadcrumbs | Same nav bar with swapped highlight color |
| Information hierarchy | Summary KPIs first vs. action queue first vs. timeline/feed primary | Same block order with different font family |
| Interaction model | Inline editing vs. slide-over inspector drawer vs. step-by-step wizard | Same form with alternate button fill |
| Density and scanning | High-density data table vs. scannable summary cards vs. progressive disclosure | Same card grid with tighter padding only |

Rejection rule: if hiding color and typography leaves two prototypes with the
same wireframe and navigation flow, treat them as duplicates and replace one
before presenting options.

## Fidelity and switcher index layout

Before creating prototypes:

1. **Match existing app conventions.** Read existing CSS variables, theme
   tokens, spacing scale, type sizes, and breakpoints from the target codebase
   when present. Avoid generic starter-kit palettes when a product theme exists.
2. **Use realistic mocked data.** Include realistic names, multi-line titles,
   large numeric values, empty states, loading skeletons, and error banners.
   Avoid lorem ipsum and dead buttons.
3. **Support desktop and mobile viewports.** Every prototype must include
   `<meta name="viewport" content="width=device-width, initial-scale=1">` and
   usable responsive behavior at both desktop (`>= 1280px`) and mobile
   (`~390px`) widths without horizontal overflow.
4. **Build a self-contained switcher `index.html`.** Place it in the scratch
   directory alongside the prototypes so reviewers can open it locally with zero
   build steps:
   - Direction selector bar linking or framing each prototype (`option-a.html`,
     `option-b.html`, etc.) with a one-line structural summary per direction.
   - Desktop / mobile viewport preview toggle (or direct open-in-tab links) for
     side-by-side review.
   - Short tradeoff table summarizing what each direction optimizes and what it
     sacrifices.

## Convergence, hybridization, and cleanup

When the reviewer picks a direction or asks to combine elements across options:

1. **Reconcile seams.** Align spacing tokens, header height, z-index layers,
   keyboard focus order, and mobile collapse behavior across merged components
   rather than pasting incompatible layouts together.
2. **Produce one target artifact.** Save the converged target prototype cleanly
   (for example `chosen.html`) and confirm explicit approval before editing
   production source files.
3. **Delete superseded scratch files before implementation.** Remove every
   rejected direction (`option-*.html`) and stale helper before writing
   production code. Verify with `git status` that scratch prototype files are
   not staged alongside production changes.

## Production parity rubric and handoff

Verify every dimension below before declaring production implementation matched
to the approved prototype:

| Dimension | Parity check |
|---|---|
| Layout geometry | Region proportions, column counts, sticky headers, and scroll containers match the approved prototype. |
| Information hierarchy | Visual prominence, heading scale, primary action placement, and reading order are preserved. |
| Visual density | Padding, row height, card rhythm, and whitespace density match without accidental bloat or crowding. |
| Interactive flows | Tabs, filters, drawers, modals, empty/loading/error states, and focus transitions work as prototyped. |
| Responsive behavior | Desktop (`>= 1280px`) and mobile (`~390px`) breakpoints collapse cleanly with zero clipping or overflow. |
| Theme and tokens | Production implementation uses the app's canonical design tokens rather than hardcoded scratch values. |

### Handoff to `browser-ui-verification`

Do not claim production completion from code inspection or unit tests alone.
Hand off to `browser-ui-verification` with:

1. The approved target prototype path (or reference screenshots) and the live
   production route/URL.
2. Both desktop and mobile viewport targets for side-by-side screenshot parity
   checks.
3. The list of interactive states (filters, drawers, modals, empty/error states)
   that must be exercised during verification.
4. Any intentional deviations explicitly approved by the requester.

Delete remaining temporary prototype scratch files after parity passes unless
the requester explicitly asks to keep them.
