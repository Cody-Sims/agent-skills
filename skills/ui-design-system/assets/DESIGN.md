# Design contract

## Scope and authority

- Product, audience, primary tasks, and surfaces:
- Change mode and protected identity:
- Owner, applicable platform standards, and scoped overrides:
- Canonical sources: link existing files or assets; mark missing links as gaps.

## Roles and implementation

| Role group | Example decision to record | Authoritative source |
|---|---|---|
| Color and surfaces | Text roles, focus, semantic status, themes, contrast pairings | |
| Typography | Families and fallbacks, sizes, line height, units, text scales | |
| Space and sizing | Gutters, density, max widths, breakpoints or anchors, safe areas | |
| Elevation and motion | Layers, durations, transition purpose, reduced-motion alternative | |
| Components | Shared primitives, states, visual and input semantics | |

For games, identify which engine assets, stylesheets, constants, or prefabs
own layout and styling. Distinguish authored units from sampled output pixels.
For web, identify authored tokens and where runtime themes resolve them.

## Behavior and content

- Navigation, primary actions, focus and back behavior:
- Loading, empty, error, success, and destructive action handling:
- Input modalities, names, localization and long-string behavior:
- Platform-specific accessible alternatives and target policy:

## Verification and exceptions

| Invariant | Scope and threshold | Evidence or gate | Exception, owner, and review date |
|---|---|---|---|
| | | | |

Record browser route or game scene coverage and required device, display,
theme, locale, text, motion, and input profiles. Distinguish verified
observations from untested targets. For a legacy exception, identify the rule
and consumer rather than only the value or count, and name the owner and
removal condition. Do not store private captures here.
