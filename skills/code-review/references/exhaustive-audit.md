# Exhaustive Codebase Audit Protocol

Read when asked to audit an entire codebase, subsystem tree, or application for
all bugs, regressions, UX defects, or performance issues rather than reviewing a
bounded diff. Stay read-only unless mutation is explicitly authorized.

## 1. Enumerate 100% of the inventory first

- List every in-scope directory, module, route, page, API endpoint, config file,
  and test suite before inspecting code.
- Partition the full inventory into disjoint ownership slices (by subsystem,
  route/page, or domain). Every in-scope file must belong to exactly one slice;
  never sample a subset and report the audit complete.

## 2. Maximize parallel fan-out

- Launch parallel read-only audit workers—one per disjoint slice—up to the
  host's safe concurrency limit in a single dispatch turn.
- Inside each worker, batch independent file reads and scoped searches in
  parallel; serialize only when a read depends on a prior result.
- Apply explicit multi-lens checks across every slice rather than a single
  general skim:
  - **Correctness and edge cases:** null/empty/boundary inputs, off-by-one,
    error propagation, partial state, stale caches, race conditions.
  - **Lifecycle and state:** cleanup/disposal, event leaks, concurrency,
    broken cross-module contracts, silent regressions against recent intent.
  - **Performance and cost:** N+1 queries, O(n²) loops, redundant renders or
    network calls, unbounded memory/cache growth.
  - **Security and trust boundaries:** missing auth/authz checks, untrusted
    sinks, unsafe deserialization, secret/PII leaks.
  - **User-facing quality (when UI is in scope):** broken layouts, mobile
    overflow/scrolling, accessibility/contrast, stale or developer-facing copy.

## 3. No artificial caps or silent deferrals

- Never stop because a round number or user-supplied minimum (such as 50 or
  100 findings) was reached while uninspected slices or defect classes remain.
- Never silently drop or defer lower-priority, structural, or "follow-up"
  findings. Report every confirmed finding in severity tiers (**Critical**,
  **Required**, **Optional**) so the caller sees the complete inventory.

## 4. Verify, deduplicate, and run to convergence

- Use fresh-context verification (adversarial framing: try to disprove each
  candidate against actual `file:line` code or runtime output) to drop false
  positives and confirm severity.
- When a confirmed defect reveals a recurring pattern (bad paradigm), run a
  codebase-wide pattern search to catch every sibling instance in the same pass.
- Deduplicate cross-slice findings without hiding affected `file:line` locations.
- Run a focused follow-up pass on high-risk areas or newly exposed defect
  classes. Stop at **convergence**: a fresh pass across remaining high-risk
  surfaces yields zero new confirmed findings (or the authorized budget/scope is
  exhausted, in which case explicitly list every uninspected slice).
