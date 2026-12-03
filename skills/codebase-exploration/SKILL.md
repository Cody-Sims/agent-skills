---
name: codebase-exploration
description: "Maps unfamiliar code and locates change sites, scoped instructions, relevant tests, and validation commands. Use when onboarding, tracing an unknown change site, or explaining repository structure; not for a known-file edit with sufficient context or reviewing a diff. Stays read-only."
license: MIT
metadata:
  version: "1.3.0"
  author: "Cody-Sims"
  tier: "core"
---

# Codebase Exploration

Answer the bounded question or find the smallest correct edit site. Do not turn
local orientation into a full repository audit.

## Workflow

1. Define the question and stop condition. Reuse current context and prior
   evidence; revisit it only when changed, missing, or contradictory.
2. Read the applicable repository and path-scoped instructions. Locate declared
   commands in manifests or task runners. Discover optional instruction/reference
   paths before reading; do not probe every filesystem ancestor or guess names.
3. Follow the relevant entry point or symbol to its callers, dependencies, and
   nearest tests. Learn the local conventions and preservation requirements.
   Map unrelated boundaries only when the user requests a repository-wide map.
4. Prefer code intelligence, then scoped file discovery and text search. Batch
   all independent reads, searches, and symbol lookups in the same turn; only
   serialize when a call depends on a prior result. Confirm exact file paths
   and approximate line locations via `glob`, `grep`, or directory listing
   before bounded range reads (such as `view_range`) or full large-file reads;
   never guess paths or line numbers. Reuse confirmed absence within the same
   unchanged scope; retry only after new evidence or a relevant filesystem
   change. Missing required guidance is a blocker, not permission to ignore it.
   A denied read is not absence: never retry it through another tool. Widen
   only for a concrete evidence gap.
5. Keep a single continuous trace local. For multi-area or repository-wide
   exploration, enumerate the full target inventory first, partition disjoint
   scopes across parallel read-only workers up to safe concurrency in one
   dispatch turn, and give each worker a question, scope, stop condition, and
   compact `path:line` evidence contract. Consume worker reports instead of
   repeating the same exploration; do not delegate work answerable in two to
   five direct calls.
6. Stop when the question is answered or the edit site, dependent call sites,
   relevant tests, and validation commands are known. Report any unresolved
   gap rather than inventing an architecture or continuing an open-ended scan.

Read [the exploration playbook](references/exploration-playbook.md) before
mapping when the repository has multiple packages, monorepo boundaries, an
unfamiliar ecosystem, or unclear entry points. Skip it for bounded local
questions where entry points are already clear.

## Boundaries

- Do not edit files, change git or remote state, or install dependencies.
- Prefer inspection to execution. Run a build, test, or lint only if it does not
  alter tracked files, install packages, or write outside build directories.
- For a running-system symptom, check relevant service readiness before treating
  startup lag as a code defect; do not perform an unrelated bootstrap audit.
- If answering requires mutation, report that boundary rather than performing it.

## Output

Return a compact evidence map: scope, repository state, change site, applicable
instructions, relevant behavior/tests, and exact validation commands with
`path:line` sources. Include boundaries only as needed. Label inference and
unknowns; do not present them as verified. Internal orientation need not become
a separate user-facing report or an unrequested file.
