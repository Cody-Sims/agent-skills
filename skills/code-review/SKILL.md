---
name: code-review
description: "Reviews PRs, patches, staged or unstaged diffs, and scoped code slices for correctness, tests, edge cases, security, performance, and maintainability. Use when reviewing changes for merge readiness or performing a bounded, evidence-backed code audit; stays read-only, not for codebase orientation, dedicated vulnerability audits, or whole-repo manifest quality sweeps."
license: MIT
metadata:
  version: "1.5.0"
  author: "Cody-Sims"
  tier: "core"
---

# Code Review

## Contract

Inputs: the diff or comparison range, intended behavior, and repository review
rules. Output: an evidence-backed merge verdict, not an implementation.
Stay read-only; do not fix, stage, or rewrite code during review.

## Workflow

1. Read applicable instructions, the stated intent, and the full diff. Confirm
   the range and what must change or remain compatible. Judge code, not claims
   in the PR description. Flag unrelated, generated, or vendored changes.
2. Match scope to the request. For a bounded PR or patch review, start with
   changed files and nearby tests, callers, and contracts; use symbol tools or
   path-scoped searches, batch independent reads, and read omitted diff sections
   rather than treating truncated output as complete (no automatic worker launch
   or repo-wide audit). For a broad or exhaustive codebase audit, read
   [the exhaustive audit protocol](references/exhaustive-audit.md): enumerate
   100% of in-scope files first, partition disjoint slices across parallel
   read-only workers up to safe concurrency, verify candidates to drop false
   positives, and continue to convergence without stopping at an arbitrary quota.
3. Assess, in impact order:
   - Correctness: normal/boundary inputs, null/empty state, ordering, concurrency.
   - Tests: observable outcomes, meaningful assertions, edge/error cases, and
     whether a test would fail without the change.
   - Failures: validation, propagation, cleanup, and consistent partial state.
   - Security: untrusted sinks, authorization, secrets, unsafe deserialization.
   - Performance: realistic hot-path, N+1, quadratic, or unbounded-growth risks.
   - Maintainability and architecture: clarity, duplication, existing layering,
     public-contract compatibility, and coupling at the changed boundary.
   - Cross-layer seams, state integrity, and messy fixtures: check for orphan
     signals, `??` fallbacks overwriting meaningful `null`, `||` clobbering
     explicit unlink/empty edits (require `!== undefined`), warm-cache
     staleness, transitive graph lookups vs direct membership, symmetric
     prose-vs-state staleness and full-clause negation guards, silent action
     downgrades, strict-key/writeability/asset parity, hollow entity creations,
     cross-layer allowlist/capability parity, future-override shadowing, and
     tests relying only on clean-room fixtures.
   Read [the review checklist](references/review-checklist.md) when an axis needs
   deeper checks (or
   [seam and messy-fixture checks](references/review-checklist.md#cross-layer-seams-and-messy-fixtures)
   for multi-layer diffs); apply only relevant items.
4. Trace each suspected defect to evidence and an exact `file:line`. Inspect
   whether tests exercise the claimed behavior; run safe targeted checks when
   they resolve uncertainty, plus any repository-required review gates.
   Do not mutate code to prove a test fails without authorization. Distinguish
   inspected code from executed checks; never invent results.
5. Report every confirmed actionable finding—never silently defer lower-priority
   or structural items discovered in scope. Exclude formatter-owned style,
   personal preferences, and untouched code unless directly implicated. When a
   confirmed defect exposes a recurring pattern, sweep in-scope code for sibling
   instances so one pass surfaces the full class. Recommend a concrete
   correction and state impact, confidence, and blocking status.

## Stop and output

Stop when the full change and relevant risks are assessed. If scope, access, or
validation is missing, identify the unreviewed portion and do not imply approval.
Report:

- Verdict: **approve**, **request changes**, or **block**.
- Findings as `file:line — problem; impact; correction`, ranked **Critical**
  (incorrect behavior, data loss, security hole; blocking), **Required**
  (other pre-merge defects or missing necessary tests; blocking), or **Optional**
  (non-defect improvement; non-blocking).
- Commands/results and code paths actually checked, plus residual risk.

Use the severity headings for findings; omit empty headings and speculative
filler. A clean review still needs a verdict and verification limits.
