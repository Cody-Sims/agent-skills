# PR Review and Promotion

Read only when resolving pull request review feedback or opening/updating a
promotion pull request into a protected branch; do not run unrelated phases.

## PR Review-Thread Resolution

1. Fetch active review comments and threads (both human and automated) using the
   host's supported read-only CLI or API for the explicit PR. Record thread IDs,
   file/line context, and whether each thread is active or outdated.
2. Verify every comment independently against the current code, tests, callers,
   and specifications before editing. Never assume a reviewer or automated bot
   finding is accurate, complete, or still applicable to the current head.
3. Classify each active thread before acting:
   * **Confirmed defect:** real bug, missing guard, contract mismatch, or valid
     in-scope maintainability issue.
   * **Verified false positive or invalid nit:** claim contradicted by current
     code, runtime behavior, or repository rules.
   * **Ambiguous or out-of-scope request:** requires human clarification or a
     separate follow-up issue rather than expanding PR scope.
4. Fix confirmed defects cleanly. Add targeted regression tests that fail
   without the fix and cover the reported edge case. Run affected tests and all
   required repository gates.
5. Rebut verified false-positive bot nits or inaccurate comments concisely with
   cited file, behavior, or test evidence. Do not add blind code churn,
   defensive workarounds, or stylistic rewrites solely to appease an automated
   reviewer.
6. Stage owned fixes by explicit paths, inspect the full staged diff, commit
   with an imperative subject and required trailers, and recheck delivery
   preflight for the updated range. Push once verified to the authorized PR head
   branch without force-pushing shared history.
7. Reply to each addressed thread with the fixing commit SHA and verification
   summary, or with the concise evidence-based rebuttal for a rejected comment.
   Resolve threads only when authorized and genuinely settled; leave contested,
   ambiguous, or human-decision threads open.
8. Wait for fresh green CI and all required status checks on the new head SHA
   before reporting the PR ready. Passing checks from earlier commits do not
   validate the updated head.

## Promotion PRs (Integration to Protected Main)

1. Refresh and verify remote refs on both the source integration branch (for
   example `develop`) and the protected target branch (for example `main`),
   resolving both to immutable commit SHAs. Never assume local refs or
   `origin/main` are current.
2. Inspect the full unpublished range (`<target-sha>..<source-sha>`) and
   merge-base with the target branch. Check for unmerged target drift,
   unexpected commits, and merge conflicts (using a non-mutating check or an
   isolated clean worktree) before opening or updating the PR. Stop on
   unresolved conflicts, unexpected history, or unverified changes.
3. Complete delivery preflight over the entire promotion range: verify all
   included commits, affected components, required review or contribution
   evidence, and mandatory branch protections or checks on the current source
   head.
4. Open or update the single intended promotion PR with a concise summary:
   included commits or milestones, linked issues and merged feature PRs, exact
   verification gates with tested head SHA and pass/fail results, known risks,
   and explicit exclusions. Read back head, base, and PR URL.
5. Preserve human merge authority. Never self-approve, force-merge, bypass
   branch protection, weaken or disable required checks/reviews, or treat PR
   creation or green CI as merge approval. Stop after reporting promotion
   readiness and hand off to an authorized human maintainer for review and
   merge.
