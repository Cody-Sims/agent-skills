# Root-Cause Tracing

Techniques for narrowing a failure to its origin and proving where the state
first becomes wrong.

## Contents

- Reading a stack trace
- Binary search on input
- Bisecting history
- Instrumentation at boundaries
- Differential diagnosis against a known-good state
- Multi-pass cross-layer trace for recurring bugs
- Partial or uncertain mutations

## Reading a stack trace

1. Read from the top frame down. The top frame is where the error surfaced; it
   is often not where the defect lives.
2. Find the deepest frame inside your own code. That frame usually holds the
   call that passed bad state into the failing operation.
3. Note the exception type and message together. The same message can arise from
   different causes; the type and the frame narrow it.
4. For a wrapped or re-thrown error, follow the cause chain to the original
   throw site.
5. Record the file and line of each frame you suspect before changing anything.

## Binary search on input

When a large input triggers a failure and a small one does not:

1. Remove or disable half the input. Re-run the exact reproduction and compare
   the failure signature, not just the exit code.
2. Keep a reduction only when it preserves the target failure. If it passes,
   test the removed half separately; disappearance alone does not locate a cause.
3. If both halves pass, retain their interacting combination and try smaller
   removals. Do not discard either half as irrelevant.
4. Repeat while preserving the failure. A minimal reproducer narrows the
   conditions; trace the state divergence before naming the cause.

The same halving applies to configuration, feature flags, and data records.

## Bisecting history

When the failure is new and a past state worked:

1. Identify a known-good revision and a known-bad revision.
2. Use a clean, authorized checkout isolated from concurrent work. Do not switch
   revisions in a shared or dirty working tree. Check out the midpoint there and
   run the reproduction command.
3. Mark good only after the target check actually passes; mark bad only for the
   same target failure. Missing tools, incompatible dependencies, or an
   unbuildable midpoint are untestable: skip them or abort to repair the harness.
4. For deterministic `git bisect run <command>`, map a genuine pass to exit 0,
   the matched target failure to 1, and an untestable revision to 125. Abort on
   unclassified harness errors; arbitrary nonzero exits are not regression proof.
5. The first bad revision names the change that introduced the defect. Read its
   full diff; the cause is usually there, even if the symptom is elsewhere.

## Instrumentation at boundaries

Place probes where data crosses a component boundary, not randomly:

1. Log or inspect the value as it enters a function and as it leaves.
2. Compare the observed value against the expected value at each boundary.
3. The boundary where expected and observed first diverge contains the defect.
4. Prefer temporary structured logging or a debugger over scattered prints, and
   remove instrumentation once the cause is found.
5. Log the value, its type, and its shape. A defect is often a wrong type,
   an empty collection, or a null where a value was assumed.

## Differential diagnosis against a known-good state

When behavior differs between two environments, revisions, or inputs:

1. Fix everything you can and vary one factor at a time.
2. Compare dependency versions, configuration, environment values, and data.
3. List every difference, then eliminate them one by one until the behavior
   changes. The factor that flips the behavior is the cause.
4. Keep the known-good state runnable so you can re-compare after each step.

## Multi-pass cross-layer trace for recurring bugs

When a bug recurs after one or more prior fixes, stop patching a single layer in
isolation. Trace the end-to-end lifecycle across every boundary before editing:

1. **Authoritative store, caches & future overrides:** confirm which store
   (local versus remote/cloud) is authoritative before reading or patching;
   inspect warm in-memory caches, stored snapshots, zero-output-run leftovers,
   and future dated overrides that silently shadow upgraded base definitions.
2. **Deployment, build-output & allowlist skew:** compare deployed revisions,
   separate build output directories, capability manifests, data/control
   isolation rules, directive sanitizers, payload allowlists, and strict-key
   validators across clients, local servers, remote APIs, and serverless
   functions.
3. **Live-external limits hidden by mocks:** run a bounded live upstream probe
   when unit mocks pass but production fails—check real payload/HTML byte
   ceilings, provider retention or safety flags, reasoning-model token budgets
   and aligned budget reservations, and live-model fallback rates.
4. **Silent fail-closed downgrades & state-update leaks:** check validators and
   fallback branches that strip action payloads into dead advisory cards, `??`
   clobbering meaningful `null`, `||` clobbering explicit unlink writes
   (`!== undefined`), stale drafted previews surviving input edits, hand-built
   URLs dropping persistent runtime query flags, and lost partial multi-step
   submission IDs.
5. **Graph, negation & multi-source precedence defects:** verify whether graph
   checks inspect only direct neighbors instead of cycle-safe transitive
   descendants (or fall back to active/superseded nodes instead of `null`),
   whether prose-vs-state guards check both `missing` and `stale`, whether
   positive keyword matches fire inside negated clauses, and whether confirmed
   plus pending records reconcile by stable ID with latest-snapshot-wins
   retraction handling.
6. **Duplicated codepaths across layers:** search for parallel implementations
   (local versus remote paths, secondary formatters, or mirrored mappers) where
   an earlier fix updated only one copy.

## Partial or uncertain mutations

1. Preserve the error and reported applied/pending effects. A failed tool call
   or statement batch does not prove unchanged state or rollback.
2. Inspect affected diff/content or read-only state, including actual database
   schema and rows. Classify intended operations as applied, unapplied, or
   uncertain. Preserve unrelated/user changes; stop if state remains unknown.
3. Diagnose the failed operation, then retry only confirmed unapplied authorized
   work against current context. Never blindly replay the batch or roll back
   user work. Prefer transactions only when supported and authorized, and
   verify their actual outcome.
4. Rerun the diagnostic probe or regression after recovery before concluding.
