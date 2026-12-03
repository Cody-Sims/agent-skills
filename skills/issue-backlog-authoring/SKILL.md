---
name: issue-backlog-authoring
description: "Authors, deduplicates, decomposes, claims, and verifies issue-tracker backlogs before and after delivery. Use when triaging findings into tracker issues, searching open or closed issues for duplicates, splitting XL epics into verifiable S/M issues, claiming issues for concurrent agents, or verifying post-merge closure; not for generic task planning without tracker issues, requirements specs, or executing parallel worktree fleets."
license: MIT
metadata:
  version: "1.0.0"
  author: "Cody-Sims"
  tier: "experimental"
---

# Issue Backlog Authoring

Keep issue trackers accurate, deduplicated, and execution-ready across human and
concurrent-agent delivery. Loading this skill does not authorize creating,
editing, assigning, or closing remote tracker records; mutate tracker state only
when authorized.

Read [GitHub CLI patterns](references/github-cli-patterns.md) when executing
deduplication, structured authoring, claiming, or closure verification with
`gh`.

## Workflow

1. **Verify candidates adversarially before filing.** For every candidate bug,
   regression, or audit finding, inspect current code, tests, or a minimal
   reproduction on the active base branch. Drop unverified claims, stale
   symptoms, and false positives instead of filing speculative issues. Record
   exact file paths, symbols, and observed evidence for confirmed items.
2. **Deduplicate against open and recently closed issues.** Search the tracker
   for matching titles, error messages, file paths, and labels across both open
   and recently closed issues. When an open issue covers the same root cause,
   append new evidence or update scope rather than opening a duplicate. When a
   recently closed issue fixed or intentionally rejected the behavior, verify
   whether the new evidence is a real regression before reopening or linking it.
3. **Decompose XL scopes into S/M issues.** Split epics and large work items
   into independently verifiable small or medium issues before execution. Every
   authored issue must state:
   - Concrete problem or goal and out-of-scope boundaries.
   - Explicit file or module anchors and expected ownership scope.
   - Observable acceptance criteria.
   - Exact verification command or inspection check.
   - Labels (type, area, priority, size) and explicit dependency links
     (`blocks` / `blocked-by` or parent epic links).
   Never commit or post private prompts, local filesystem paths, credentials, or
   internal session identifiers to public trackers.
4. **Refresh and claim before implementation.** Immediately before starting
   work, re-read the target issue, recent comments, linked PRs, and sub-issues
   for scope edits or competing work. Explicitly claim and assign the issue
   (assignee, claim comment, or in-progress label per repository convention)
   before branching so concurrent agents do not double-claim the same item. If
   an issue is already claimed or blocked, stop and pick an unblocked item or
   coordinate with the owner.
5. **Verify closure after merge.** After a PR merges, confirm every linked
   issue transitioned to the expected closed state with accurate resolution
   metadata (PR link, closing commit, and remaining follow-up links). Remove
   stale in-progress labels or orphaned claims on completed or deferred issues;
   never close an issue whose acceptance criteria remain partially unmet—split
   or record the remainder in a linked follow-up issue.

## Boundaries

- Use `requirements-and-spec-writing` when product scope or requirements are
  still unclear.
- Use `planning-and-task-breakdown` for in-session execution plans without
  tracker authoring.
- Use `git-and-pr-workflow` for branching, commits, rebasing, and PR creation;
  use `parallel-worktree-delivery` to run multi-agent worktree fleets.

## Output

Return verified versus dropped candidates (with evidence), duplicate matches
and update/link actions, structured S/M issues (or draft bodies when tracker
writes are not authorized), active claim/freshness status, and post-merge
closure verification results.
