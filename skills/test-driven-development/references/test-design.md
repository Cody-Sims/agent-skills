# Test Design

Deeper guidance for choosing test levels, keeping tests deterministic, writing
meaningful assertions, and deciding what deserves a test.

## Contents

- Choosing the right level
- Multi-layer seams and messy-state fixtures
- Structuring a test
- Determinism techniques
- Assertion quality
- Coverage judgment
- Partial or uncertain writes

## Choosing the right level

Match the test to the behavior you need to observe, at the lowest level that can
observe it.

- Unit: a single function, branch, or calculation in isolation. Fast and
  numerous. Use for logic, edge cases, and error handling.
- Integration: several units collaborating across a real boundary, such as a
  module talking to a store or parser. Use when the contract between components
  is the risk.
- End-to-end: a full user-visible flow through the running system. Slow and
  brittle; reserve for a few critical paths.

A common failure is testing everything end-to-end. Broad tests are slow, flaky,
and vague about what broke. Push each behavior to the lowest level that still
proves it.

## Multi-layer seams and messy-state fixtures

Isolated unit tests cannot detect broken handoffs between layers. When a
feature or bug fix spans two or more layers (for example domain logic,
serializer or cache, validator, and UI renderer), pair focused unit tests with:

- **One end-to-end seam test:** feed real producer output through serialization,
  caching/validation, and the downstream consumer or renderer. Verify sentinel
  values (such as meaningful `null` surviving `??` fallbacks), active signal
  consumption, and final rendered labels/units.
- **One messy-state regression test:** exercise realistic stateful conditions
  instead of clean-room defaults alone, such as a warm in-memory cache during a
  post-write read, pending/unconfirmed snapshots alongside confirmed records,
  ceiling or boundary states, stale persisted artifacts, or zero-output runs.

Never write tests that treat silent validation stripping or broken fallback
strings as expected passing behavior.

## Structuring a test

1. Arrange: build only the state this behavior needs. Avoid shared fixtures that
   hide dependencies.
2. Act: exercise one behavior through the public interface.
3. Assert: check the observable outcome.

Keep the three phases visible. Name the test after the behavior and the expected
result so a failure reads as a specification.

## Determinism techniques

- Randomness: inject a seeded generator or set a fixed global seed in setup. Log
  the seed so a failure can be replayed.
- Time: inject a clock or fixed timestamp. Never assert against the current wall
  clock, and do not rely on local timezone.
- Shared state: reset singletons, module caches, and global registries before or
  after each test. Give each test unique keys, ports, and temporary paths.
- Ordering: do not depend on test execution order or on unordered collection
  iteration order. Sort before asserting when order is not guaranteed.
- Async: await all work and wait for an observable condition on a bounded
  timeout rather than sleeping a fixed duration.
- External resources: stub or isolate network, filesystem, and clock so a test
  does not depend on the environment.

## Assertion quality

- Assert the outcome a user or caller can observe, not an internal call count,
  unless the interaction itself is the contract.
- Prefer specific expected values over loose checks like not-null or
  greater-than-zero when the exact value is known.
- One behavior per test keeps failures diagnosable. Multiple unrelated
  assertions in one test hide which expectation broke.
- Include at least one edge and one error case for logic with branches: empty
  input, boundary values, and invalid input.
- A ceremonial assertion restates the implementation or cannot fail. Replace it
  with one that pins real behavior, or remove it.

## Coverage judgment

Coverage measures executed lines, not verified behavior. High coverage with weak
assertions gives false confidence.

- Test behavior and contracts, not private structure that refactoring will
  change.
- Do not test third-party libraries, language features, trivial accessors, or
  constants.
- Prioritize the code most likely to break: complex branching, calculations,
  parsing, state transitions, and error paths.
- If a test would never fail under any realistic change, it adds maintenance
  cost without protection. Delete it.

## Partial or uncertain writes

1. Preserve the error and reported applied/pending outcomes. Failed write calls
   and statement batches are not inherently atomic.
2. Before another write, inspect affected diff/content or persistent state.
   Classify intended changes as applied, unapplied, or uncertain. Preserve
   unrelated/user changes; stop if actual state cannot be established.
3. Retry only confirmed missing work against current context, never the original
   whole patch/batch or a reset of user work. Use a transaction only when
   supported and authorized; do not assume the failed call rolled back.
4. Rerun the affected cycle step after recovery. A partial test write, timeout,
   or tool error does not establish behavioral red or green.
