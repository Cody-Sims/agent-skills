---
name: systematic-debugging
description: "Diagnoses failures, bugs, and regressions by reproducing exact errors, testing one hypothesis at a time, and isolating the root cause before fixing. Use when diagnosing an unconfirmed bug, regression, failing test or build, crash, exception, wrong output, or intermittent failure; not for implementing agreed behavior or a confirmed reproducible fix test-first, reviewing a patch, or auditing already-green tests."
license: MIT
metadata:
  version: "1.6.0"
  author: "Cody-Sims"
  tier: "core"
---

# Systematic Debugging

## Contract

Inputs: observed versus expected behavior, failure command/input, and relevant
environment. Output: a confirmed cause and verified fix with a regression test,
or a precise blocker. No speculative production edits before reproduction and
an evidence-backed explanation; diagnostic probes are allowed.

## Workflow

1. Read applicable instructions and capture the full error, stack/cause chain,
   exit code, and failing assertion verbatim. Preserve exact diagnostic evidence
   without exposing secrets; identify any redactions.
2. Find and run the smallest deterministic reproduction using existing commands.
   Record command, input, and environment. When a failure is intermittent or
   order-dependent, read [flaky tests](references/flaky-tests.md) before
   retrying or patching; bound attempts/time and capture failing seed/order/state.
   A missing tool or dependency is a readiness problem, not proof of an
   application defect: follow documented, authorized setup for demonstrated
   missing prerequisites, retry the same command, or report blocked.
3. Narrow the search to the error location, input/output path, recent changes,
   and differences from a known-good state. Use symbols or path-scoped searches
   with bounded output; expand only for evidence. Do not launch workers or map
   unrelated architecture for one continuous failure trace.
4. State one falsifiable hypothesis with the predicted observation. Test it with
   the smallest boundary probe, breakpoint, or bisection; confirm or reject it
   before another hypothesis. Trace bad state backward to its first divergence,
   not just the final throwing frame. Read
   [root-cause tracing](references/root-cause-tracing.md) before patching when
   the failure crosses layers, state stores, or async boundaries, or when stack
   analysis, instrumentation, history/input bisection, or differential diagnosis
   is needed. When a bug recurs after prior fixes, do not patch one layer in
   isolation: run a multi-pass cross-layer trace checking authoritative state
   store identity, cached/persisted artifacts and future overrides, live
   upstream limits vs mocks and build-output freshness, frontend/backend
   deployment and allowlist skew, silent fail-closed downgrades, and duplicated
   codepaths across boundaries (see
   [multi-pass cross-layer trace](references/root-cause-tracing.md#multi-pass-cross-layer-trace-for-recurring-bugs)).
5. Correct the proven origin. Do not swallow errors, clamp bad state, add blind
   retries, or special-case the observed input to hide the symptom. Once the
   defect pattern is confirmed, run parallel scoped searches across the codebase
   for sibling instances of the same root cause; fix in-scope siblings or
   explicitly list out-of-scope occurrences instead of leaving identical bugs
   behind. If the bug exposes a systemic bad paradigm, add or propose a durable
   guard (lint rule, invariant test, or scoped repository instruction update)
   when authorized. Remove diagnostic instrumentation when finished. Add a
   regression test and show it fails without the fix for the expected reason,
   then passes with the fix.
6. Rerun the exact reproduction, then affected surrounding tests and required
   repository gates. Combine compatible selectors rather than repeating full
   suites after each probe. For flakes, report bounded runs/seeds and residual
   intermittency; one green attempt does not prove nondeterminism gone.

If a probe or fix partially fails or its write outcome is uncertain, read
[mutation recovery](references/root-cause-tracing.md#partial-or-uncertain-mutations)
before another mutation. Reconcile actual state and rerun the relevant probe.

## Stop and output

If repeated fixes expose unrelated failures, stop patching and return to step 3:
recheck the mental model, coupling, and known-good differences. If reproduction,
prerequisites, or diagnosis remain unavailable, report the blocker rather than
claiming a fix.

Return reproduction command/input, exact relevant error, confirmed cause and
evidence, fix, regression red/green results, final commands/results, and remaining
uncertainty. Do not infer success from inspection or omit an unresolved verdict.
