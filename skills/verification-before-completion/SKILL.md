---
name: verification-before-completion
description: "Verifies completion claims against inspected artifacts and relevant post-change command results. Use before claiming edits, fixes, builds, tests, or subagent deliverables are done, fixed, passing, working, or ready; evidence must match the current state and claimed scope. Not for read-only lookups or exploratory answers."
license: MIT
metadata:
  version: "1.4.1"
  author: "Cody-Sims"
  tier: "core"
---

# Verification Before Completion

Do not claim success from expectation, stale evidence, or a worker's summary.
Verify the final relevant state without rerunning unchanged checks ceremonially.
Verification governs completion claims; it does not turn a repairable failed
check into a reason to abandon an authorized implementation.

## Procedure

1. Name the claim and evidence that would prove it: reproduction, tests, build,
   lint, type checks, or artifact inspection. Match evidence to the claim.
2. Inspect the final diff or artifact. Choose the smallest check covering the
   changed behavior and its edges, plus every repository-required gate.
   Do not replace a required full suite with a focused test.
3. Run checks after the final relevant change. Read actual output and exit status;
   a nonzero exit is failure even when the log contains a success message.
   Keep a compact record of command, tested state, scope, result, and artifact.
4. Reuse recorded output from this session, including an earlier turn, only when
   it followed the final relevant change and the tested inputs, dependencies,
   configuration, environment, and artifacts remain unchanged. Otherwise rerun.
   A cached pass, previous-session result, or worker summary alone is insufficient.
5. For a bug fix, rerun the original failing case and confirm the symptom is gone.
   Check dependent service readiness for runtime reproductions; an unavailable
   prerequisite is not proof of a product defect or a successful fix.
6. For delegated work, inspect actual artifacts and recorded command output/exit
   status. Do not trust only a completion message. Verify shared integration
   separately; serialize gates that write the same generated or temporary state.
7. **Run an adversarial read-only seam gate for multi-layer changes.** Before
   claiming a multi-layer feature or bug fix (spanning two or more architectural
   layers, shared schemas, caching, async/background pipelines, or AI/LLM
   verifiers) is done, perform a read-only `rubber-duck` or structured seam
   review checking:
   - Seam and sentinel preservation (`null` vs `undefined`, `??` fallbacks
     overwriting meaningful `null`, orphan signals with zero consumers).
   - Warm-cache invalidation and write-through consistency on post-write reads.
   - Schema backward compatibility (Expand-Contract rollout and strict key
     validation).
   - Local versus cloud or multi-surface parity.
   - Stale persisted-artifact superseding and expiry, including zero-output runs.
   - Actual rendered output and labels (units, badges, CTAs, and zero developer
     fallback strings).
8. **Verify completeness before stopping.** Re-read the original request and
   confirm every requested sub-item, target area, in-scope open issue, and
   surfaced finding is resolved or explicitly reported as blocked. Never stop
   after the first pass, a single wave, or an arbitrary quota (such as 50 or
   100 items) while actionable in-scope work remains, and never silently defer
   lower-priority or structural findings discovered during execution. When UI,
   push, issue closure, or deployment is in scope, verify the actual rendered,
   pushed, or deployed state and confirm no regressions to existing behavior.
   Classify remaining items as actionable, waiting on a known active operation,
   genuinely blocked, or outside the agreed scope. A blocker needs an observed
   missing prerequisite, permission, decision, ownership conflict, or hard limit
   plus its affected items and next safe action; "not attempted", lower priority,
   a failed first attempt, or a completed skill phase is not a blocker.
   Repair in-scope failures and rerun affected checks when authorized; continue
   independent safe work while a local blocker persists. Preserve real user
   pauses, approval gates, read-only roles, and host limits. Add newly found work
   only when required by the request or tightly coupled to the change.
9. Widen or repeat checks for failures, integration risk, changed tested state,
   or required gates, not merely a new handoff. Preserve every required case and
   assertion; disclose pre-existing or unavailable checks rather than hiding them.

## Evidence boundaries

- Build success does not prove tests, lint, types, or runtime behavior.
- A focused test does not prove a full suite.
- Unit tests passing in isolation do not prove cross-layer seams, warm-cache
  consistency, or rendered output accuracy.
- Correct-looking code does not prove the original symptom is fixed.
- Shorter instructions or smaller outputs do not prove lower billed usage,
  faster completion, or better task quality; those require matched measurements.

## Output

Return a nonempty outcome with the supporting evidence appropriate to the request
and any unresolved limitation. Keep logs and repeated checklists out of the final
handoff; retain exact evidence for inspection. Never describe partial, blocked,
or unverified work as complete.
