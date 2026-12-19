# UI state and regression checklist

Use the subset relevant to the changed behavior; record exclusions and why.
Prefer real content and version-matched tools over proxy measurements.

| Concern | Website or DOM surface | Game runtime surface |
|---|---|---|
| Layout | Narrow and wide layouts, text enlargement, wrapping, intentional scroll regions, sticky overlays, focus not obscured | Authored and actual resolution, aspect and safe margins, UI/text scaling, panels that grow, viewport and world-camera separation |
| Actions | Native controls, focus/keyboard, touch targets, hover-independent information, correctly named actions | Confirm and cancel, directional neighbors, initial and restored focus, button remaps and current glyphs, pointer/touch where supported |
| State transitions | Loading, empty, success, error, retry, back, duplicate submit, confirmation or undo | First run, gameplay, pause/resume, inactive or empty list, interrupted transition, controller reconnect and save/reload as applicable |
| Content | Locale, long labels and values, explicit request status, no essential color-only cue | Dynamic or translated item text, contrast against moving backgrounds, captions or redundant feedback, reduced motion where supported |
| Stability | Preserve URL or filter state and avoid layout shifts during async loads | Preserve settings across scenes and reload, block input leakage under modals, check representative frame timing when affected |

For a repeated defect, keep a short **symptom -> mechanism -> consumer ->
case** record. Example: two checkout routes share a footer row that fails for
long primary labels at a narrow width, while a data grid has legitimate
horizontal scrolling. Assert that both footer actions remain visible and
activatable on both routes, and that the data grid remains scrollable. A
document-width assertion alone can miss the clipped inner row.

Use a failing result on the original condition before the repair where feasible.
Keep tolerances tied to design or platform policy. Test behavior or measured
geometry, not only the presence of the new class or token in source.
