# Local session coordination: design sources

The local coordination protocol covers independent agent sessions working in
linked worktrees of one trusted local Git repository. It does not replace a
lead session's subagent scheduler, an issue tracker, or crash recovery.

| Source | Design decision | Limit |
|---|---|---|
| [Git worktree](https://git-scm.com/docs/git-worktree#_details) and [Git repository layout](https://git-scm.com/docs/gitrepository-layout) | Discover the common Git directory from each worktree; keep one app-owned coordination store there. Reserve each writing worktree separately. | An isolated index is not ownership of a source path or shared test resource. `git worktree lock` protects worktree administration, not task claims. |
| [SQLite transactions](https://sqlite.org/lang_transaction.html#deferred_immediate_and_exclusive_transactions) and [SQLite locking](https://sqlite.org/lockingv3.html) | Recheck dependency and conflict state in the same short write transaction that grants a claim. Use the default rollback journal on local storage. | A database transaction cannot stop another process from editing files. An expired check-in is not evidence that a writer stopped. |
| [Node.js 22 SQLite API](https://nodejs.org/docs/latest-v22.x/api/sqlite.html) | Use the built-in SQLite driver and bound parameters rather than adding an install or external service. | Running the helper without an experimental flag needs Node.js 22.13 or later with SQLite support. |
| [GitHub assignees](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/assigning-issues-and-pull-requests-to-other-github-users) and [Claude Code agent teams](https://code.claude.com/docs/en/agent-teams) | Use tracker records for issue intent and runtime teams or messages for dispatch and context. Neither substitutes for the local claim observed by both independent sessions. | GitHub permits multiple assignees. A runtime team's task list serves its own lead and worker scope. No cloud coordination is inferred. |

The catalog already separates dependency planning, lead-led worktrees, tracker
ownership, and recovery. The uncovered operation is claiming an exclusive path
or mutable resource before either of two independently launched sessions starts
editing. Keep allow/deny decisions at that boundary. In particular, loss of a
messaging handle should block only work that overlaps an unreconciled claim.

The capability to verify is coordination correctness, not agent throughput:
race overlapping writers, distinguish independent and dependent tasks, and
exercise lost owners and stale grants. Deterministic controls can establish
ledger behavior. A model's improvement, cross-host behavior, adoption by
other sessions, or time savings need separate evidence.
