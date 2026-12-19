# Shared local claim ledger

Run the helper from the assigned Git worktree using its actual installed or
reviewed path. Every linked worktree resolves the same local database
`agent-session-coordination-v1.sqlite` underneath Git's common directory.
Use only a trusted local filesystem. Do not copy it between clones, place it on
a network share, or write it using a different ledger tool. The helper does
not make worktrees, launch agents, edit source, or call a provider.

For an explicitly opted-in repository, give each independent launcher the same
startup rule: before editing, load `local-session-coordination`, read the shared
status and live Git state, and claim the agreed task in the writing worktree.
When the rule was not given to an existing peer, reconcile its scope directly
instead of assuming the ledger contains all work.

## Two-session example

The coordinator registers the approved tasks from either worktree. `enqueue`
reads one JSON object from standard input. Declare ancestors before dependents.

```bash
node "$coord" enqueue <<'JSON'
{"id":"parser-fix","paths":["src/parser"],"resources":["parser-fixture-cache"],"requires":[]}
JSON

node "$coord" enqueue <<'JSON'
{"id":"parser-docs","paths":["docs/parser.md"],"resources":[],"requires":["parser-fix"]}
JSON

node "$coord" status
```

In the parser worktree, the first writer claims the task. Save the returned
token in that session for its grant updates:

```bash
node "$coord" claim parser-fix parser-session
node "$coord" heartbeat parser-fix "$claim_token"
node "$coord" complete parser-fix "$claim_token"
```

Use the last command only after verifying the agreed parser milestone. In a
different worktree, the second writer can then claim `parser-docs`. An unrelated
ready task need not wait for either writer. Do not dispatch two candidates
merely because both appear in `status`: each claim rechecks current conflicts,
including the calling worktree.

## Operations and refusal handling

| Operation | Contract |
|---|---|
| `status` | Read registered tasks, owners, grant generations, freshness, and individually ready tasks. An absent ledger reads as empty without being created. Live Git and tracker checks still apply. |
| `enqueue` | Register a bounded task ID and its scopes. Paths are repo-relative, literal file or directory paths, not globs; a directory covers descendants. Use stable IDs and named resources that all peers agree identify the same mutable object. |
| `claim ID OWNER` | Atomically check dependency completion, path and resource conflicts, and exclusive writer use of the calling worktree. Record the generated grant token and generation. |
| `heartbeat ID TOKEN` | Record a check-in for the current grant from its worktree. A claim more than 30 minutes old without a check-in is stale but still blocks conflicts. |
| `complete ID TOKEN` | Mark the verified milestone done and make eligible dependents available. Git acceptance, if required, is a separate check. |
| `release ID TOKEN` | Return unfinished work to the queue after preserving it and reconciling effects. A later claim gets a different token and generation. |
| `recover ID GENERATION` | Explicitly release a stale grant in the named generation. Use only after the maintainer authorizes recovery, verifies the old writer has stopped, and preserves or reconciles work. No Git/filesystem ownership changes are made. |

Use scopes for actual writes, not just files mentioned in the task. For
example, two disjoint edits are not independent if their tests both write
`tmp/report.json` or use the same local database. Use one integration owner
and an agreed resource such as `repo-integration` for jobs that mutate shared
refs. A claim reserves its declared scope until completion or release. When a
shared resource is needed only for a later gate, isolate that gate as a
dependent task, but never start it before its own claim. Do not clear the
database or modify it to make work look available.

Path conflict checks compare normalized declarations, not filesystem targets.
Use the target's repo-relative path for a symlink alias within the worktree and
one agreed resource ID for effects outside it. A grant binds the worktree, not
its branch or commit; recheck live Git state before using a grant after a branch
change or session restart.

Treat nonzero exits, `SQLITE_BUSY`, broken output, and unknown outcomes as
unconfirmed operations. Inspect `status` and reconcile before attempting
another claim or state change. If a claim succeeded but its token was lost,
do not issue a replacement claim; follow the authorized recovery path. Never
include grant tokens, absolute worktree paths, personal data, or session
transcripts in remote messages, issues, or PRs.
