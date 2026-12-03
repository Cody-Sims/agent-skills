---
name: parallel-worktree-delivery
description: "Executes multi-agent Git worktree fleets with exclusive ownership, dependency waves, serialized integration, and merge gates. Use when delivering independent streams on separate branches/worktrees; not for task planning alone, one small change, or GitHub-hosted cloud agents."
license: MIT
metadata:
  version: "1.4.0"
  author: "Cody-Sims"
  tier: "experimental"
---

# Parallel Worktree Delivery

Run only an authorized fleet; loading is not consent to spawn, install, or mutate
Git/remote state.

## Prepare

1. Read path instructions; inspect branch/status/worktrees/operations and verify
   base/integration checkout. Never stash, commit, switch, or overwrite others'
   live work.
2. Bound streams/concurrency/time/cost to approved resources. Delegate substantial
   independent work only; honor requested runtime/model, invent no controls.
3. Assign separate branches/worktrees and exclusive files; order streams by
   dependency so any unblocked, file-disjoint stream can backfill freed slots.
   Coordinator owns shared files; exact-section exceptions serialize writes.
4. Before delegation, complete the capability preflight in
   [fleet setup](references/fleet-setup.md): resolve required skills to supported
   native names or authorized source paths and record actual messaging limits.
   Carry verified routes into worker prompts; block unsupported dependent work
   instead of installing globally or expanding permissions. Isolate or serialize
   writable dependencies, caches, outputs, databases, and ports. No concurrent
   shared installs; bound CPU-heavy jobs.

## Dispatch and collect

1. Supply objective/stop, branch/worktree/base, ownership, instructions/setup,
   scoped checks, allowed actions, and the capability contract. Fill approved
   concurrency/resource slots in a single turn with independent ready streams,
   then use **rolling slot backfill**: as soon as any slot frees or a straggler
   slows down, immediately dispatch the next unblocked stream whose owned paths
   are strictly disjoint from every still-running worker (never overlapping a
   straggler's files).
2. Subagents run in isolated contexts and do not inherit parent skills. For
   routine workers, embed a compact 3-5 line inline mandatory gate checklist
   (owned paths, pre-fix failing check/test, scoped validation,
   root-cause/no-silent-deferral, handoff format) instead of forcing 3-4 heavy
   skill reloads; reserve explicit native/source skill loads for specialized
   domain tasks. Workers confirm required loading routes before dependent work
   and report cross-boundary needs rather than editing.
3. Record runtime/provider, requested and observed model (or unknown), usable
   worker handle, and owned repository/worktree/branch/base/tip in the handoff.
   Continue independent work without letting a slow or timed-out straggler stall
   unrelated disjoint slots. Use notifications/bounded known-ID waits, not tight
   polling/discovery or duplicate workers. Collect paths/commits, exact
   checks/results, conflicts, and boundary requests.
4. Session/task IDs from history are not necessarily addressable worker IDs.
   Confirm the runtime's visible handle and message capability before contacting
   an external or resumed worker. On an unavailable handle, preserve its checkout
   ownership and use a durable handoff or report blocked; do not repeatedly send,
   spawn a replacement owner, or infer that its files are free to edit.
5. Send only to explicit known message-capable handles. Deduplicate recipients
   and batch within the host-reported limit; do not hardcode a provider cap or
   use broad scopes to bypass it. One-shot workers are result-only unless the
   host explicitly supports follow-up. Unknown capabilities are blockers, not
   permission to probe by sending.

## Integrate

1. Read [integration playbook](references/integration-playbook.md) before merges.
   Freeze tips; review ownership/full diffs. Serialize integration/shared Git
   administration in the clean coordinator checkout.
2. Merge one stream at a time; inspect recent commit, PR, or issue intent for
   both sides before resolving conflicts so previously shipped user-facing
   behavior is preserved rather than silently dropped. Stop on unresolved
   ownership/behavior disagreements or failed checks.
3. Run all repository-required **per-merge** gates after each merge. Without a
   mandated full gate, check integrated changes and cross-stream interactions
   to catch semantic conflicts (clean textual merges that break combined
   behavior). Never substitute worker/pre-merge evidence or defer required gates
   to the final wave.
4. Coordinator owns integration fixes; rerun affected checks/required gates before
   another merge without resource races. As merges land or slots free, continue
   rolling backfill of unblocked disjoint streams until the entire authorized
   queue is complete or genuinely blocked—never wait on a wave barrier or pause
   for a generic continue while disjoint work is ready. Review final diff/required
   final gates; when issue tracking, push, or deployment is in scope, verify
   issue closures, pushed refs, and live state. Stage explicit owned paths;
   remote writes/clean-worktree cleanup need consent.

## Output

Return stream schedule/ownership, worker IDs/integrated tips, per-merge
checks/results, conflicts/fixes, and pending work/blockers. No transcript dump;
distinguish local integration from remote delivery.
