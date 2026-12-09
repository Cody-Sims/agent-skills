# Seam and Fixture Credibility

Use this reference when auditing or strengthening tests for multi-layer features,
caches, schemas, validators, external integrations, or rendered views.

## Contents

- Verify cross-layer seams and consumers
- Require realistic messy fixtures
- Pair mocks and offline E2E with bounded live probes and visual inspection
- Reject green assertions on silent downgrades

## Verify cross-layer seams and consumers

Unit tests passing in isolation do not prove that a feature works across layer
boundaries. Require tests that pass real producer output through the serializer,
cache, validator, and renderer or downstream consumer.

- **Sentinel & unlink preservation:** prove that meaningful `null` values
  survive nullish-coalescing (`??`) fallbacks and that explicit unlink/clear
  inputs use `!== undefined` rather than falsy `||` defaults.
- **Strict-key, writeability & asset parity:** validate generated payloads
  through strict-key schemas, verify downstream targets/metrics are actually
  writeable and prerequisite-checked, and confirm structural metadata matches
  associated media assets.
- **Non-hollow entity creation & draft/URL hygiene:** prove creation flows
  persist complete non-hollow records and render on their destination view
  (never routing CTAs to generic brief/inbox dead ends), invalidate drafted
  previews on input edits, preserve persistent runtime query flags through
  shared URL builders, and retain partial multi-step submission IDs until
  reconciled.
- **Graph, staleness & negation symmetry:** test cycle-safe transitive graph
  walks returning `null` (never falling back to active or superseded nodes),
  symmetric prose-vs-state staleness checks (`missing` and `stale` after
  stripping negated phrases), and full-clause negation guards before positive
  keyword matching.
- **Consumer wiring & rendered formatting:** prove every emitted UI, parser, or
  event signal has an active downstream consumer, and assert final rendered
  strings, units, badges, and labels so double-formatting (for example
  `2 / 4 / 5`) or dropped prefixes fail the suite.

## Require realistic messy fixtures

Flag test suites that only test cold empty caches, clean confirmed records, or
happy-path payloads. Clean-room fixtures hide stateful production defects.

Include messy-state fixtures relevant to the module under test:

- Warm in-memory caches populated before post-write reads to verify invalidation
  or write-through updates.
- Pending or unconfirmed snapshots alongside confirmed records reconciled by
  stable ID so the latest snapshot wins and retractions cancel earlier ready
  signals.
- Future dated overrides alongside base-definition upgrades to verify overrides
  are cleared or reconciled rather than silently shadowing the upgrade.
- Boundary and ceiling states (zero, max capacity, exact thresholds, overflow).
- Stale or expired persisted artifacts left by older schema versions or earlier
  runs, verified against the authoritative state store (local versus cloud).
- Empty or zero-output scheduled/background runs to prove stale artifacts are
  superseded or cleared rather than left live.

## Pair mocks and offline E2E with bounded live probes and visual inspection

Offline unit mocks and deterministic fixture E2E suites cannot observe live
provider limits, model quality drift, or rendered layout defects:

- **Bounded live upstream smoke probes:** pair mocks with bounded live probes
  to catch real HTML/response byte sizes (for example `> 1.5 MB`), provider
  retention or safety flags, thinking-model reasoning token budgets (such as
  `>= 4000` tokens with aligned budget reservations), and stale parallel build
  output directories.
- **Bounded live-AI multi-domain quality audits:** pair deterministic offline
  E2E suites with bounded live-model quality checks that inspect actual
  generated content and fallback rates across domains.
- **Direct visual & mobile ergonomics inspection:** do not rely on DOM queries
  alone; inspect rendered desktop (for example `1440x900`) and mobile
  (`390x844`) screenshots across light and dark themes to catch mid-word heading
  wraps, duplicate drawer headings, clipped modal checklists, and `< 44px` tap
  targets.

## Reject green assertions on silent downgrades

Never write or retain tests that assert broken degradation as expected success:

- Do not treat silent validation stripping of valid fields as a green case.
- Do not assert unexecutable action proposals silently downgraded into dead
  advisory-only cards, broken fallback cards, or developer placeholder labels
  as passing behavior; assert deterministic resolution of unambiguous payloads
  (failing closed on conflicts or gated targets) and quarantine of unexecutable
  proposals.
- Assert the intact contract directly so validation or seam regressions fail
  loudly instead of passing silently.
