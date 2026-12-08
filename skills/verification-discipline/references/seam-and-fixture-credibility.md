# Seam and Fixture Credibility

Use this reference when auditing or strengthening tests for multi-layer features,
caches, schemas, validators, or rendered views.

## Verify cross-layer seams and consumers

Unit tests passing in isolation do not prove that a feature works across layer
boundaries. Require tests that pass real producer output through the serializer,
cache, validator, and renderer or downstream consumer.

- **Sentinel preservation:** prove that meaningful `null` values survive
  nullish-coalescing (`??`) fallbacks and serialization without collapsing into
  defaults or `undefined`.
- **Consumer wiring:** prove that every emitted UI, parser, or event signal has
  an active downstream consumer rather than remaining an orphan field.
- **Rendered formatting:** assert the final rendered strings, units, badges, and
  labels so double-formatting (for example `2 / 4 / 5`) or dropped prefixes fail
  the suite.

## Require realistic messy fixtures

Flag test suites that only test cold empty caches, clean confirmed records, or
happy-path payloads. Clean-room fixtures hide stateful production defects.

Include messy-state fixtures relevant to the module under test:

- Warm in-memory caches populated before post-write reads to verify invalidation
  or write-through updates.
- Pending or unconfirmed snapshots alongside confirmed records to verify state
  precedence and reconciliation.
- Boundary and ceiling states (zero, max capacity, exact thresholds, overflow).
- Stale or expired persisted artifacts left by older schema versions or earlier
  runs.
- Empty or zero-output scheduled/background runs to prove stale artifacts are
  superseded or cleared rather than left live.

## Reject green assertions on silent downgrades

Never write or retain tests that assert broken degradation as expected success:

- Do not treat silent validation stripping of valid fields as a green case.
- Do not assert user-facing broken fallback cards, developer placeholder labels,
  or degraded advisory tips emitted on validator failure as passing behavior.
- Assert the intact contract directly so validation or seam regressions fail
  loudly instead of passing silently.
