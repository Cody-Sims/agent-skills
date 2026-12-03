# Session Handoff

Record factual, verifiable state only. Do not include secrets, credentials,
tokens, or raw session transcripts.

## Workspace and Git State

- Repository:
- Branch:
- Base ref:
- HEAD SHA:
- Worktree path:
- Working tree status:
- Owned paths (exclusive scope):

## Live-State Reconciliation

- Verified against live state at (UTC timestamp):
- Drift from prior summary (landed, stalled, diverged, or regressed):
- Linked PRs and statuses:
- Linked issues and statuses:
- Active sibling worktrees, branches, and claimed issues (do-not-touch):

## Progress

### Completed

- [Item] — commit SHA or artifact reference

### Pending

- [Disjoint next item] — prerequisite or dependency (if any)

## Verification Status

Mark unexecuted checks `not-run`; never infer a pass from an earlier revision.

| Command | Scope | Status (`passed` / `failed` / `not-run`) | Notes |
|---|---|---|---|
| | | | |

## Uncertain External Operations and Blockers

List any interrupted remote write, migration, or external run whose outcome is
unconfirmed. Never replay blindly; reconcile via idempotent checks or escalate.

- Operation ID / idempotency key:
- Target system and action:
- Observed receipt or status:
- Required user decision or reconciliation step:
- Active blockers:

## Next Safe Command

```bash
# First read-only command to verify live state on resume before editing
```

- Next safe action after verification:
