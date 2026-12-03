# GitHub CLI Patterns for Issue Backlog Authoring

Use these `gh` command patterns only when GitHub Issues is the active tracker
and remote inspection or mutation is authorized.

## Contents

- [Deduplication queries](#deduplication-queries)
- [Structured issue authoring](#structured-issue-authoring)
- [Pre-work freshness and claiming](#pre-work-freshness-and-claiming)
- [Post-merge closure verification](#post-merge-closure-verification)
- [Public-repository privacy hygiene](#public-repository-privacy-hygiene)

## Deduplication queries

Search both open and recently closed issues before creating any new issue.
Query by keyword, error text, file anchor, and label:

```bash
# Search open and closed issues matching a symbol, file path, or symptom
gh issue list --state all --limit 50 \
  --search "keyword OR file-anchor" \
  --json number,state,title,labels,updatedAt,closedAt,url

# Inspect recently closed issues to catch recent fixes or intentional wontfix decisions
gh issue list --state closed --limit 30 \
  --json number,title,stateReason,closedAt,labels,url
```

When an existing open issue matches the root cause, append verified evidence
rather than creating a duplicate:

```bash
gh issue comment <number> --body-file - <<'EOF'
Verified on current base branch (`<commit-sha>`):
- Anchor: `path/to/file.ext` (`symbolName`)
- Observed evidence: <concise reproduction or command output>
EOF
```

## Structured issue authoring

Pass issue bodies via `--body-file -` with a quoted heredoc (`<<'EOF'`) to
prevent shell expansion of backticks, `$`, or quotes. Keep issues scoped to S/M
independently verifiable slices:

```bash
gh issue create \
  --title "<imperative summary>" \
  --label "type:bug,size:S,area:<area>" \
  --body-file - <<'EOF'
## Problem / Goal
<verified defect or bounded objective>

## Out of Scope
- <explicit non-goal>

## File Anchors & Ownership
- `path/to/file.ext` (`symbol`)

## Acceptance Criteria
- [ ] <observable behavior or invariant>

## Verification
```bash
<exact command or inspection check>
```

## Dependencies
- Parent: #<epic-number>
- Blocked by: #<dependency-number> (or None)
EOF
```

Check available repository labels before passing `--label` so commands do not
fail on nonexistent labels:

```bash
gh label list --limit 100 --json name,description
```

## Pre-work freshness and claiming

Always re-read the issue right before branching to catch scope edits, newly
linked PRs, comments, or competing assignees:

```bash
gh issue view <number> \
  --json number,state,title,body,assignees,labels,updatedAt,comments,closedByPullRequestsReferences
```

If the issue is open, unblocked, and unclaimed, claim it atomically with
assignee, status label (if the repository uses one), and a brief claim comment
noting branch or scope:

```bash
gh issue edit <number> --add-assignee @me --add-label "status:in-progress"
gh issue comment <number> --body "Claiming #<number> on branch \`<branch-name>\`."
```

If an assignee or active claim comment already exists, do not overwrite it;
select another unblocked issue or coordinate with the current owner.

## Post-merge closure verification

After a PR merges, confirm linked issues closed and clear any stale claims:

```bash
# Inspect merged PR and linked closing references
gh pr view <pr-number> \
  --json number,state,mergedAt,mergeCommit,closingIssuesReferences

# Confirm each linked issue state, reason, and labels
gh issue view <number> --json number,state,stateReason,labels,assignees,closedAt
```

If auto-close keywords did not fire after all acceptance criteria were verified
on the merged commit, close explicitly and clear stale in-progress labels:

```bash
gh issue edit <number> --remove-label "status:in-progress"
gh issue close <number> --reason completed \
  --comment "Verified closed by merged PR #<pr-number> (\`<merge-commit-sha>\`)."
```

If acceptance criteria remain partially unmet after merge, keep the issue open
or file a linked follow-up issue recording the exact remaining scope, and remove
any orphaned claim if work is paused.

## Public-repository privacy hygiene

Before running `gh issue create`, `gh issue edit`, or `gh issue comment` on any
public repository, verify the payload excludes:

- Private user prompts, internal chat transcripts, or raw session identifiers.
- Local filesystem paths (home directories, drive letters, worktree roots, or
  machine usernames).
- Secrets, API tokens, cookies, private keys, or internal hostnames.
- Unrelated private repository names, customer data, or internal ticket IDs.

Sanitize stack traces and command outputs to repository-relative paths before
posting.
