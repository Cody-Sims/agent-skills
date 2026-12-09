---
name: verification-discipline
description: "Audits and hardens existing tests and CI gates against vacuous assertions, copied production logic, unbounded checks, unenforced invariants, and dirty builds. Use when investigating suspicious green tests, repairing test credibility, or enforcing validation; not for ordinary test-first features or routine completion checks."
license: MIT
metadata:
  version: "1.4.0"
  author: "Cody-Sims"
  tier: "experimental"
---

# Verification Discipline

A green test must catch its claimed bug. Never weaken assertions, broaden mocks,
skip cases, or copy production logic to obtain green; failures are findings.

## Workflow

1. **Bound the proof.** Read applicable testing instructions; name the protected
   behavior/invariant/build property. Run the narrow existing baseline and inspect
   its production call/assertion. Stay within this target; do not chase coverage.
2. **Strengthen observation.** Assert externally visible behavior, fixed examples,
   independent fixtures, or invariants through the real module, not just names,
   return types, or absence of a throw. Unit tests passing in isolation do not
   prove cross-layer behavior: cover producer -> serializer -> cache ->
   validator -> renderer seams (such as `??` preserving meaningful `null`,
   `!== undefined` preserving explicit unlinks, strict-key payload checks and
   downstream writeability, non-hollow entity creation verified on its
   destination view, emitted signals having downstream consumers, and rendered
   units or labels avoiding double-formatting). Flag clean-room-only and
   fixture-only suites: require realistic messy fixtures (warm caches, pending
   alongside confirmed snapshots with stable-ID retractions, ceiling/boundary
   states, stale persisted artifacts, future overrides, and zero-output runs),
   bounded live upstream smoke probes and live-model multi-domain quality audits
   where external providers or LLMs are involved, and direct desktop/mobile
   theme screenshot inspection for UI changes. Never assert silent validation
   stripping or dead advisory fallback cards/labels as expected green behavior. Read
   [red-green proof](references/red-green-proof.md) when adding/strengthening
   assertions or investigating vacuity, and
   [seam and fixture credibility](references/seam-and-fixture-credibility.md)
   when auditing multi-layer seams, live probes, or messy-state fixtures.
3. **Prove sensitivity.** Use a reversible negative control matching the target:
   mutate production for behavior assertions, or isolated CI/config/build inputs
   for gate and build properties. The real guard must fail on the intended
   assertion, then pass after restoring only that control. Never
   overwrite unrelated work or commit the mutation. If unsafe, mark proof blocked.
   Still-green mutants need stronger tests; real bugs need fixes or blockers,
   never looser expectations.
4. **Enforce relevant gates.** Required gates must invoke durable invariant tests,
   not leave them in unused scripts. Bound CPU workloads and set explicit
   per-test timeouts. Compare worktree before/after builds and inspect tracked
   churn: a defect or explicit owning-gate decision, not consent to reset unrelated
   work. Read
   [invariant and gate patterns](references/invariant-and-gate-patterns.md) for CI
   enforcement, timeouts, report-only adoption, or build purity.
5. **Preserve invariants when pruning slow tests.** When auditing or pruning
   slow or bloated suites for CI speed, separate redundant test bloat from real
   invariant guards. Before removing or merging a test, prove via Step 3 that
   remaining checks still fail when the protected invariant breaks; never drop
   unique behavioral coverage solely to cut runtime. Broad runtime profiling
   and latency triage stay outside this skill.
6. **Verify and stop.** Run the focused proof, then the relevant full gate on final
   state, not repeated unchanged gates. Return behavior, commands/results,
   mutation/red-green evidence, exposed bugs, timeout/report-only changes, and
   build cleanliness relative to baseline. Mark unrun/failed checks blocked;
   green alone is not credibility.
