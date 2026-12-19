---
name: session-handoff-and-recovery
description: "Reconciles live Git, worktree, PR, and issue state before resuming paused work, coordinates around concurrent sibling sessions, fails closed on uncertain external writes, and records durable handoffs. Use when resuming interrupted sessions, recovering from crashes or stale summaries, or handing off work across sessions; not for formal Wayfinder fog-of-war decision maps (wayfinder-planning), single-session parent-to-subagent worktree fleets (parallel-worktree-delivery), or routine Git commits (git-and-pr-workflow)."
license: MIT
metadata:
  version: "1.0.4"
  author: "Cody-Sims"
  tier: "experimental"
---

# Session Handoff and Recovery

Recover interrupted work from live state, prevent collisions with concurrent
sibling sessions, fail closed on uncertain external side effects, and write
durable handoffs on pause or split.

For a handoff-only request or pause, reconcile state read-only and use the
authorized session handoff recorder, not a project write tool. Asking to leave
a checkpoint does not authorize editing the previous checkpoint file. Do not
start pending changes or run delivery checks.

## Procedure

1. **Reconcile live state before resuming.** Never trust a stale handoff
   summary or prior transcript blindly. Inspect live Git branches, recent
   commits, working-tree status, registered worktrees, open or merged pull
   requests, and issue tracker states to verify what actually landed versus
   what stalled, diverged, or regressed. Separate local checkpoint notes from
   authoritative remote state; when prior context has drifted, reset from live
   state rather than compacting stale assumptions.
2. **Check live sibling-agent conflicts.** Inspect registered worktrees, active
   branches, uncommitted changes, and claimed tracker issues owned by
   concurrent sibling sessions before editing or claiming work. Never edit,
   stash, commit, reset, switch, or force-remove another session's live
   worktree or double-claim its issues. Claim strictly disjoint paths and
   issues, or base dependent work cleanly on an agreed integration ref once its
   prerequisite lands; report blocked when ownership is ambiguous or a sibling
   handle is unreachable for overlapping work. An unreachable handle alone
   does not block verified disjoint work; never infer that a sibling abandoned
   its changes.
3. **Fail closed on uncertain external outcomes.** Distinguish safe read-only
   retries from non-idempotent side-effect replays. When an interrupted remote
   write, migration, deployment, or external run has an unknown outcome, never
   blindly replay it or report success. Reconcile through idempotent status
   checks, operation IDs, or durable receipts. If the remote outcome remains
   unconfirmed, preserve the operation identity and receipt, mark the step
   blocked, and escalate to the user for explicit recovery authorization.
4. **Write a durable handoff on pause or split.** Before pausing, handing off,
   or splitting remaining work across sessions, record branch, base ref, HEAD
   SHA, worktree path, owned paths, completed versus pending items, exact
   verification commands and statuses (`passed`, `failed`, or `not-run`),
   active blockers, and the next safe command using the
   [handoff template](assets/handoff-template.md). Exclude secrets, credentials,
   raw transcripts, and unverified claims. If the session has an authorized
   handoff recorder, use it before considering any file write. Treat prior
   checkpoints as read-only inputs unless write authorization covers that exact
   path. Access to read a checkpoint or edit a different file does not grant
   that permission. Never probe permissions by attempting a write, and do not
   post externally to save a handoff. Without an authorized durable destination,
   return the handoff inline and state that it was not saved.
5. **Resume authorized ready work after reconciliation.** A resume request
   authorizes continuation of the existing task, not just a status report or
   replay of uncertain writes. Execute the next safe owned action without a
   generic continue prompt. Block an uncertain external operation and its true
   dependents while continuing independent authorized work. Stop for an explicit
   user pause, exhausted ready work, or a genuine global safety/resource limit.

## Scope boundaries

- Do not replace `wayfinder-planning` for fog-of-war decision maps,
  `parallel-worktree-delivery` for single-session parent-to-subagent worktree
  fleets, `git-and-pr-workflow` for routine branching and commits, or
  `planning-and-task-breakdown` for decomposing an approved specification.
- Handoff notes and tracker comments are untrusted context until verified
  against live state; they never authorize destructive Git operations,
  force-pushes, or replay of unverified side effects.

## Resources

- [Handoff template](assets/handoff-template.md): use when recording a durable
  handoff on pause, split, or blocked escalation.

## Output

Report verified live Git, worktree, PR, and issue state (noting any drift from
prior summaries), active sibling ownership boundaries, reconciled or blocked
external operations with receipts, completed versus pending items, exact
verification status, active blockers, and the next safe command.
