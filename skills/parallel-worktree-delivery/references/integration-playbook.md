# Integration Playbook

Read only for authorized integration. Use a clean coordinator-owned checkout;
never switch the live primary checkout just to obtain the integration branch.

## Contents

- [Merge one branch at a time](#merge-one-branch-at-a-time)
- [Conflict handling](#conflict-handling)
- [Cross-cutting integration fixes](#cross-cutting-integration-fixes)
- [Validation resources](#validation-resources)
- [Rolling backfill and straggler handling](#rolling-backfill-and-straggler-handling)

## Merge one branch at a time

1. Verify checkout identity, clean status, intended base, and submitted worker tip.
   Freeze worker writes to that tip and review its full diff/ownership. Switch
   branches only in an available checkout with no unrelated work or operation.
2. Merge the verified stream tip using repository merge policy, one at a time.
   Serialize merges and shared Git administration; never rewrite shared history.
3. Run every repository-required per-merge gate on the resulting candidate. When
   a full gate is not mandated, select checks covering the changes/interactions.
   Worker/pre-merge evidence cannot establish post-merge correctness.
4. On failure, stop integration and fix the interaction before another merge.
   Recheck status after validation, including generated tracked changes.

## Conflict handling

Inspect both intents. For append-only documents preserve both valid entries and
check coherence; do not blindly concatenate structured data or remove markers.
Source resolutions must satisfy the ownership map and behavior tests. Escalate
unresolved ownership/intent conflicts; stage only explicit authorized paths.

## Cross-cutting integration fixes

The orchestrator owns fixes that no worker could have seen in isolation, such as:

- Tooling config that stops covering files after a directory move.
- CPU-bound architecture tests that need explicit timeouts under parallel load.
- Build-generated tracked files that become dirty only after merged changes
  interact.

Keep fixes small and coordinator-owned. Rerun affected checks and all mandated
gates after each fix; use scoped checks when policy permits, not automatic full
reruns merely because a worker handed off.

## Validation resources

Separate writable caches, build outputs, databases, and ports, or serialize their
use with worker checks. A worktree or dependency symlink alone does not isolate
these resources. Never mutate shared dependencies while checks are using them;
bound concurrent CPU-heavy jobs and report resource-related failures accurately.

## Rolling backfill and straggler handling

Rolling slot backfill keeps workers moving without relaxing serialized
integration. Merge each verified stream tip one at a time and run every
repository-required per-merge gate on the resulting candidate. As soon as a
merge passes its gates or an approved concurrency slot frees, backfill the slot
immediately rather than waiting on a rigid wave barrier.

Before dispatching any backfilled stream, verify all of the following:

1. Every prerequisite stream merged cleanly and passed its required per-merge
   gates on the current integration base; branch the new worktree from that
   updated tip.
2. The candidate stream's owned paths are strictly disjoint from **every**
   still-running, slow, timed-out, or unavailable active worker's owned files
   and from pending coordinator-owned shared-file edits. Refuse to dispatch any
   overlapping stream while another owner holds those paths.
3. Shared documents are conflict-free and coherent, and any cross-boundary change
   requested by a completed stream is assigned explicit ownership before
   dispatch.
4. Validation resources remain isolated or serialized against active workers and
   coordinator merge gates, and the live primary checkout stays untouched unless
   its owner consented.
5. Routine backfilled workers receive the compact 3-5 line inline mandatory gate
   contract (subagents do not inherit parent skills), reserving explicit
   verified skill loads for specialized domain tasks.

When a straggler slows down, times out, or becomes unaddressable:

- Continue merging already-verified completed streams serially and backfilling
  free slots with unblocked, file-disjoint work.
- Preserve the straggler's checkout ownership; never merge an unverified tip,
  reassign its files, or launch a replacement writer.
- Keep only streams that depend on or overlap the straggler blocked; resolve the
  straggler through bounded known-ID waits, an authorized durable handoff, or
  explicit escalation if it blocks remaining queue progress.

Before closing delivery, confirm all required final gates passed on the final
integrated candidate with no redundant reruns of unchanged checks unless
repository policy requires them.
