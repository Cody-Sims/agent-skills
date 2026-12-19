---
name: local-session-coordination
description: "Coordinates separate agent sessions editing the same Git repository on one machine. Use when independent sessions may duplicate work, collide across worktrees, or need to claim files and shared resources before editing; not for resuming a single session, assigning tracker issues alone, or dispatching a lead session's subagents."
license: MIT
compatibility: "Uses trusted local Git worktrees and Node.js 22.13 or later with built-in SQLite. Does not coordinate separate clones or hosted agents."
metadata:
  version: "1.0.0"
  author: "Cody-Sims"
  tier: "experimental"
---

# Local Session Coordination

Give each independent writer an explicit local claim. Use messaging for context,
not as evidence of ownership. Loading this skill does not authorize edits,
delegation, recovery, merges, or publishing.

## Coordinate before editing

1. **Identify the peers and authority.** Confirm the tasks, the authorized
   coordinator for shared decisions, and the repository's current worktrees,
   branches, dirty paths, and active issues or PRs. Verify that every
   participating worktree shares the same local Git directory. Preserve
   claims and live work outside this ledger; an empty ledger does not mean
   the repository is idle.
2. **Register actual write scope.** Agree on stable task IDs, exclusive paths
   (including generated outputs), named mutable resources (such as a cache,
   database, port, or Git integration lane), and prerequisites with their
   completion milestones. Keep true dependencies separate from avoidable
   resource conflicts. Assign shared contracts and integration to one
   coordinator. Treat overlapping path prefixes as conflicts even when
   branches differ; split into disjoint scopes or sequence them.
3. **Claim before dispatch or edit.** Read the
   [ledger contract](references/ledger.md). From the intended worktree, use the
   [helper](scripts/coordination.mjs) to read status and claim a ready task.
   A ready list or chat acknowledgment is not a grant. Proceed only on a
   successful claim after independently checking known nonparticipants.
   If the claim fails or its result is uncertain, reread state; never retry
   a write blindly or start a replacement worker.
4. **Backfill safely.** Start disjoint ready work as capacity frees; do not
   wait for a whole batch. A blocked task holds only its dependents and
   conflicting scopes. Respect worktree, time, cost, and machine limits.
   Give each worker a compact contract: objective, base/worktree, exclusive
   paths and resources, exact validation, and handoff. Use known runtime
   handles and completion notifications for in-session helpers; do not
   assume a local task ID can address a separate session. Give read-only
   reviewers an immutable base and tip rather than another writer's
   changing worktree. Check for an existing owner before delegating the
   same investigation again.
5. **Maintain and reconcile ownership.** Check in while working and recheck
   ownership before integration or shared side effects. An existing grant does
   not cover an expanded scope; stop those writes and register and claim
   approved work separately. An old heartbeat or unreachable owner does not
   free a claim. Use session handoff and recovery to verify the owner has
   stopped, preserve uncommitted changes, and reconcile uncertain effects
   before any explicitly authorized reassignment. Do not transfer a token
   to a replacement worker.
6. **Verify and release.** Record the artifact or commit, exact checks,
   unresolved risks, and the next responsible owner. Mark done only after
   the agreed milestone. Release unfinished work only when its files and
   effects are safe for the next owner. Serialize integration in the
   authorized worktree and run required gates there; a worker's passing
   test is not integration evidence.

## Boundaries

- Start with `planning-and-task-breakdown` for task decomposition. Use
  `parallel-worktree-delivery` when a single lead actually owns a subagent
  fleet. Use `session-handoff-and-recovery` for interruptions and uncertain
  external effects; use `issue-backlog-authoring` for tracker management.
- The ledger coordinates cooperating sessions; it does not lock source
  files, stop old processes, authenticate users, or grant authorization.
  If it is unavailable, do not claim exclusivity. Continue only verified
  disjoint or read-only work, or use one explicitly agreed coordinator who
  has reconciled any active claims first.

## Output

Report the owner and worktree for each active task, ready independent work,
each blocked scope and its reason, and the next integration or handoff
milestone. Keep grants and local identifiers out of external tracker records.
