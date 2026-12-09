# Review Checklist

Per-axis checks for a thorough review. Apply the ones relevant to the change;
not every item applies to every diff. Anchor each finding to a `file:line`.

## Contents

- Correctness
- Tests
- Cross-layer seams and messy fixtures
- Error and edge cases
- Security
- Performance
- Readability and maintainability
- Architecture and boundaries

## Correctness

- Boundary values: empty, zero, one, negative, maximum, and off-by-one.
- Conditionals: inverted logic, wrong operator, unreachable or always-true branches.
- Null, undefined, and missing keys handled where they can occur.
- Ordering and sorting assumptions hold for unordered sources.
- Concurrency: shared mutable state, race conditions, and non-atomic updates.
- State transitions cover every reachable case, including the error path.
- Return values and status codes match the documented contract.

## Tests

- New behavior has a test that fails without the change.
- Tests assert observable outcomes, not just that code ran.
- Edge and error cases are covered, not only the happy path.
- Tests are deterministic: seeded randomness, injected time, reset shared state.
- No test is disabled, skipped, or weakened to make the change pass.
- Assertions are specific rather than loose or ceremonial.

## Cross-layer seams and messy fixtures

Apply these checks whenever a diff crosses layers, graphs, caches, schemas,
allowlists, or renderers:

1. **Orphan signals:** every new or modified UI, parser, or event field is read
   by an actual downstream consumer rather than emitted unused.
2. **Meaningful `null`, `??`, and explicit unlinks (`!== undefined`):** nullish
   coalescing (`??`) does not overwrite intentional `null` sentinels, and
   clearable/unlinkable fields check `!== undefined` instead of falsy `||`.
3. **Warm-cache staleness & future-override shadowing:** writes invalidate or
   write through warm caches, and base-definition upgrades clear or reconcile
   future dated overrides that would otherwise shadow them.
4. **Deterministic resolution & quarantine over silent downgrade:** unambiguous
   action payloads are deterministically synthesized or resolved (failing closed
   on conflicts or gated targets), while unexecutable or invalid proposals are
   quarantined rather than stripped into dead advisory-only cards.
5. **Transitive graph walks & superseded nodes:** recommendation and dependency
   lookups walk cycle-safe transitive descendants rather than direct set
   membership, returning `null` instead of falling back to an already-active or
   superseded node.
6. **Symmetric staleness, full-clause negation & multi-source reconciliation:**
   prose-vs-state guards check both `missing` and `stale` contradictions after
   stripping negated clauses; positive keyword/substring matchers run after
   full-clause negation guards; confirmed and pending snapshots reconcile by
   stable ID so newer retractions cancel earlier ready signals.
7. **Strict-key validation, writeability, asset parity & non-hollow creation:**
   generated payloads pass strict-key validation, reference writeable downstream
   targets and verified prerequisites, keep structural/directional metadata
   aligned with visual assets, and persist complete non-hollow entities verified
   on their destination view (never routing creation CTAs to generic inbox or
   brief handlers).
8. **Cross-layer allowlist, capability & draft/URL parity:** new tools and
   endpoints are audited end-to-end across capability manifests, data/control
   isolation, directive sanitization, payload allowlists, and local/remote/
   serverless handler parity; persistent runtime query flags flow through shared
   URL builders; input edits invalidate drafted previews; partial multi-step
   writes retain submission IDs until reconciled.
9. **Expand-Contract schema risk & rendered output:** payload changes and strict
   key checks remain compatible across staged deployments; rendered units,
   ratios, badges, and CTAs avoid double-formatting and never expose developer
   fallback strings.

Also verify that multi-layer test suites include realistic messy fixtures (warm
caches, pending alongside confirmed records, boundary ceilings, stale persisted
artifacts, and zero-output runs) rather than clean-room happy paths alone.

## Error and edge cases

- Errors are handled or propagated, never silently swallowed.
- Input is validated at trust boundaries before use.
- Resources are released on both success and failure paths.
- Failure messages are actionable and do not leak sensitive data.
- Partial failure leaves the system in a consistent state.

## Security

- Untrusted input is validated and encoded before reaching a sink such as a
  query, a shell, a filesystem path, or rendered output.
- Authorization is checked for every privileged operation, not only in the UI.
- No secrets, tokens, or credentials in source, logs, or error messages.
- No unsafe deserialization, dynamic code execution, or template injection.
- New dependencies are necessary, pinned, and from a trusted source.
- External and model-generated data is treated as untrusted boundary input.

## Performance

- No accidental quadratic or worse loops over large inputs.
- No repeated work or per-item queries that could be batched (N+1).
- No unbounded memory growth, caches without eviction, or leaked handles.
- Expensive work is kept out of hot paths and tight loops.
- Flag only measurable, realistic impact; avoid speculative micro-optimization.

## Readability and maintainability

- Names describe intent; no misleading or abbreviated identifiers.
- Functions have a single clear responsibility and reasonable length.
- No duplicated logic that should be shared, and no dead code left behind.
- Comments explain why, not what, and match the code.
- Complex logic is structured so the next reader can follow it.

## Architecture and boundaries

- The change respects existing layering and does not bypass an interface.
- No new tight coupling or circular dependency between modules.
- Shared logic lives in the right layer, not duplicated across boundaries.
- Public interfaces and data contracts remain compatible or are versioned.
- The change follows established conventions in the surrounding code.
