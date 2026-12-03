# Worktrees and Conflicts

Read for worktree isolation, bulk stale-worktree audits, conflicts, or recovery;
do not run every section.

## Contents

- [Worktrees](#worktrees)
- [Bulk Stale-Worktree Safety Audit](#bulk-stale-worktree-safety-audit)
- [Resolving Conflicts](#resolving-conflicts)

## Worktrees

A worktree isolates a second checkout without stashing or switching live work.
Use it for review/testing, independent development, or authorized history work.

1. Inspect `git worktree list`; verify the base and approved destination. A branch
   can be checked out in only one worktree. Never override that protection.
2. Create a new branch with `git worktree add -b <branch> <path> <base>`, or an
   available existing branch with `git worktree add <path> <branch>`.
3. Keep destinations outside the primary working tree and within authorized write
   boundaries. Worktrees share repository metadata, not isolated remote state.
4. Isolate writable validation outputs, caches, ports, and dependencies, or
   serialize their use. Never run concurrent installers on shared dependencies.
5. Before authorized cleanup, inspect tracked, untracked, and ignored work and
   verify no unique/unpushed work remains. Remove the clean owned worktree normally
   with `git worktree remove <path>` before `git branch -d <branch>`; no force.
6. Use `git worktree prune` only for confirmed obsolete records of directories
   already removed, not as routine cleanup of another owner's worktrees.

## Bulk Stale-Worktree Safety Audit

Run this Git-portable audit before removing multiple stale or completed
worktrees. Stay read-only until explicit user confirmation is granted.

1. Enumerate registered worktrees with `git worktree list --porcelain`. Record
   each path, checked-out branch or detached HEAD SHA, `locked` status, and
   `prunable` state. Never target the primary checkout or another owner's active
   worktree.
2. Check locks and active processes for every candidate worktree. Inspect
   in-progress Git operations (rebase, merge, cherry-pick, or bisect) and verify
   no active shell, editor, watcher, test runner, or build process is using that
   exact worktree path. Mark any locked or in-use worktree as blocked.
3. Inspect dirty tracked, untracked, and ignored state inside each candidate
   worktree with `git -C <path> status --short --untracked-files=all`. Also
   check for relevant ignored local artifacts or tooling that removal would
   discard. Mark any dirty worktree as blocked/preserve.
4. Verify whether unique unmerged commits remain against fresh base/remote refs:
   * Check patch equivalence with `git cherry -v <base> <head>` and branch
     ancestry with `git merge-base --is-ancestor <head> <base>`.
   * For squash-merged or rebased PRs where commit SHAs differ, verify the merged
     PR record and confirm no unique tree or patch content remains unmerged
     against the target branch. A missing remote branch is not proof of merge.
   * Mark any worktree with unpushed or unique unmerged commits as
     blocked/preserve.
5. Present a per-worktree audit summary (path, branch/HEAD SHA, lock/process
   status, dirty state, merge or unique-commit evidence, and disposition:
   eligible vs. blocked) and require explicit user confirmation naming the
   worktrees to remove before mutating anything.
6. Remove only confirmed clean, unused, eligible worktrees normally with
   `git worktree remove <path>` before `git branch -d <branch>`. Never force a
   dirty, locked, or unmerged refusal with `--force`, `git branch -D`, or manual
   directory deletion. If an obsolete worktree holds unique commits or dirty
   work the user wants retired, preserve it first (for example via an authorized
   branch, patch, or recovery archive) before removal. Run `git worktree prune`
   only for confirmed stale records whose directories are already absent.

## Resolving Conflicts

1. Read `git status` to identify the current operation and conflicted paths.
   Do not start a second operation. Open each conflict:

   ```
   <<<<<<< HEAD
   current side
   =======
   other side
   >>>>>>> other
   ```

2. Inspect each intent and reconcile behavior, not just markers. `git show :2:path`
   and `git show :3:path` expose available conflict stages. During rebase,
   "ours"/"theirs" do not mean the same branch roles as an ordinary merge; inspect
   commits rather than assuming a side is your original change.
3. Remove markers, stage resolved owned paths explicitly, review the full staged
   diff, and validate affected behavior plus repository-required gates.
4. Continue only the matching operation:
   * Rebase: `git rebase --continue`.
   * Merge: `git merge --continue`.
   * Cherry-pick: `git cherry-pick --continue`.

### Recovering

1. If resolution is unclear, preserve new work and use the matching `--abort`
   only when authorized; do not blindly reset or discard edits made mid-operation.
2. After a bad rewrite, inspect `git reflog` and preserve the previous tip with
   an authorized recovery branch before deciding how to restore it.

### Reducing Conflicts

Keep commits focused. Integrate the base when needed, not automatically at every
handoff. Rebase only local-only history; merge to preserve published/shared commits.
