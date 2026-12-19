---
name: codebase-quality-audit
description: "Audits an entire codebase or subsystem read-only via 100% file-manifest partitioning, parallel quality scans, and adversarial verification. Use when auditing repository health for bugs, dead code, bloat, duplication, or stale docs; not for PR/diff review (code-review), onboarding orientation (codebase-exploration), executing refactors (refactoring-and-dead-code-removal), vulnerability audits (security-review), or .shadow graphs (shadow-observe)."
license: MIT
metadata:
  version: "1.1.1"
  author: "Cody-Sims"
  tier: "experimental"
---

# Codebase Quality Audit

## Contract

Inputs: target repository or subsystem scope, explicit exclusions (generated,
vendored, or build output), and applicable repository instructions. Output: a
verified, coverage-accounted quality inventory ready for backlog or refactoring
handoff. Stay strictly read-only: never edit, fix, format, stage, or delete
repository files during the audit. Do not mutate inside this read-only phase.
When the enclosing request also authorizes repairs, return verified findings
to the execution coordinator for a separate repair phase in the same task;
do not refuse the entire request or imply that the audit delivered the repairs.
A read-only worker never upgrades its own permissions.

## Workflow

1. **Build a complete file manifest.** Enumerate 100% of in-scope files before
   inspecting code and record every exclusion with its rationale. Initialize a
   coverage ledger tracking `files_audited / total_files` across all slices.
   Never sample a subset, claim complete coverage from partial reads, or stop
   early after reaching an arbitrary finding quota.
2. **Partition disjoint slices in parallel.** Split the manifest into
   non-overlapping directory, module, or domain slices so every in-scope file
   belongs to exactly one slice. Dispatch parallel read-only workers—one per
   slice up to safe host concurrency—and batch independent reads within each
   slice.
3. **Scan every slice across five quality lenses.** Inspect every file in each
   slice for:
   - **Verified runtime and logic bugs:** null/boundary faults, broken
     invariants, swallowed errors, resource leaks, concurrency/state flaws,
     and recurring cross-layer anti-patterns (direct-neighbor-only graph walks,
     asymmetric staleness or missing negation guards, silent action downgrades,
     hollow creations, `||` unlink bugs, future-override shadowing, and
     allowlist/capability or local-vs-remote drift).
   - **Provable dead code:** unreachable branches, unused exports, orphaned
     modules, and obsolete feature/config paths confirmed against callers.
   - **Overengineering and bloat:** single-use abstractions, pass-through
     indirection, speculative configurability, and unnecessary wrappers.
   - **Monolithic files and duplication:** oversized multi-responsibility
     modules, copy-pasted logic blocks, and diverging parallel implementations.
   - **Stale and fragmented documentation:** outdated READMEs, contradictory
     architecture notes, broken command examples, and duplicated docs.
   Read [the audit rubric](references/audit-rubric.md) for lens criteria,
   adversarial false-positive filtering rules, and the coverage ledger format.
4. **Run an adversarial verification pass.** Challenge every candidate finding
   independently against exact `file:line` source, callers, configuration,
   dynamic entry points, and tests before reporting. Drop speculative claims,
   intentional idioms, and false positives. Deduplicate overlapping cross-slice
   findings without hiding affected locations, and sweep in-scope code for
   sibling instances of confirmed systemic patterns.
5. **Deliver an issue-ready handoff.** Rank every verified finding by severity
   (`Critical`, `High`, `Medium`, `Low`) and effort (`S`, `M`, `L`) with exact
   `file:line` evidence, impact, and concrete remediation. Never silently drop
   or defer confirmed lower-severity or structural findings. Hand off verified
   items to `issue-backlog-authoring` for backlog creation or
   `refactoring-and-dead-code-removal` for behavior-preserving cleanup without
   modifying repository files inside the audit.

## Stop and output

Stop only when `files_audited == total_files` across every in-scope slice and
every reported finding passes adversarial verification. If access or budget
blocks a slice, record the exact limitation and inspect other accessible slices
within the authorized budget. A hard global limit still stops the run. Mark
coverage incomplete and list every uninspected slice; never count exclusions
invented after a failed read as audited files.

An audit-only request ends with the inventory. For an authorized audit-and-fix
request, the coordinator continues with targeted debugging or behavior-preserving
refactoring and final verification without a generic continue prompt. Preserve
every verified finding in the repair queue; genuine ownership, approval, or
prerequisite blockers remain explicit and do not authorize speculative fixes.

Report:
- **Coverage ledger:** `files_audited / total_files`, slice totals, explicit
  exclusions, and any uninspected gaps.
- **Verified findings:** grouped by severity as `file:line — lens; problem;
  evidence; effort; remediation; handoff target`.
- **Verification summary:** count of dropped false positives with top rejection
  reasons, plus next-step handoffs (`issue-backlog-authoring`,
  `refactoring-and-dead-code-removal`, or targeted defect fixes).
