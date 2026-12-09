# Codebase Quality Audit Rubric

Read this rubric when applying the five audit lenses, filtering false positives
during adversarial verification, or formatting the coverage ledger and handoff.

## Table of contents

1. [Manifest and coverage ledger format](#1-manifest-and-coverage-ledger-format)
2. [Quality lens criteria](#2-quality-lens-criteria)
3. [Adversarial verification and false-positive filtering](#3-adversarial-verification-and-false-positive-filtering)
4. [Severity, effort, and issue-ready handoff](#4-severity-effort-and-issue-ready-handoff)

## 1. Manifest and coverage ledger format

Enumerate all in-scope files before opening source files. Exclude only
explicitly declared non-source paths (for example vendored packages, lockfiles,
compiled output, or binary assets) and state each exclusion rule explicitly.

Partition the manifest so every in-scope file appears in exactly one slice:
- `sum(slice.total_files) == manifest.total_files`
- Zero overlap between slices
- One read-only worker per slice up to host concurrency limits

Track progress in a coverage ledger until `files_audited == total_files`:

```markdown
| Slice | Scope Path | files_audited / total_files | Status | Uninspected Files |
|---|---|---|---|---|
| S1 | `src/core/` | 14 / 14 | complete | none |
| S2 | `src/api/` | 11 / 11 | complete | none |
| S3 | `docs/` | 6 / 6 | complete | none |
| **Total** | **All in-scope** | **31 / 31 (100%)** | **complete** | **none** |
```

Anti-early-stopping rules:
- Never stop after reaching an arbitrary finding count (such as 10 or 50) while
  uninspected slices remain.
- Never extrapolate a clean verdict or full-repo summary from sampled files.
- If permissions, unreadable files, or budget interrupt the audit, record the
  exact `files_audited / total_files` ratio and list every uninspected path.

## 2. Quality lens criteria

Apply all five lenses to every slice. Record exact `file:line` anchors for
every candidate.

### A. Verified runtime and logic bugs
- **Include:** null/undefined dereferences, off-by-one bounds, division by zero,
  unhandled error paths, swallowed exceptions, leaked handles/timers/listeners,
  race conditions, broken state invariants, silent data corruption, and
  high-frequency cross-layer defect patterns:
  - *Graph & superseded-node walks:* checking only direct set membership instead
    of cycle-safe transitive descendants, or falling back to active/superseded
    nodes instead of returning `null`.
  - *Asymmetric staleness & negation/retraction flaws:* prose-vs-state guards
    checking only `missing` or only `stale` (without stripping negated clauses),
    positive substring/keyword matches lacking full-clause negation guards, and
    multi-source readers failing to reconcile confirmed + pending snapshots by
    stable ID (latest wins so retractions cancel earlier ready signals).
  - *Silent downgrade-as-feature:* degrading unambiguous or unexecutable action
    proposals into dead advisory-only cards instead of deterministic payload
    synthesis (fail-closed on conflicts/gated targets) or quarantine.
  - *Writeability, asset parity & hollow creation:* generated payloads skipping
    strict-key validation, targeting unwriteable metrics or unverified
    prerequisites, mismatching structural metadata with demonstration media, or
    creation flows persisting hollow records / routing CTAs to generic brief or
    inbox dead ends without destination rendering.
  - *Allowlist, capability & store/override drift:* tool or endpoint drift
    across capability manifests, data/control isolation, directive sanitization,
    payload allowlists, and local/remote/serverless parity; unverified
    authoritative store identity (local vs cloud); and future dated overrides
    shadowing upgraded base definitions.
  - *Draft, unlink & runtime-flag leaks:* falsy `||` clobbering explicit unlink
    inputs (`!== undefined`), hand-built URLs dropping persistent runtime query
    flags, stale drafted previews surviving input edits, and partial multi-step
    writes dropping submission IDs before reconciliation.
  - *Mock/fixture & visual blind spots:* mock-only assumptions hiding real
    upstream response byte limits, provider retention flags, reasoning-model
    token/budget alignment, stale parallel build outputs, live-model fallback
    rates, or desktop/mobile light/dark theme ergonomic defects (mid-word wraps,
    duplicate drawer headings, clipped modal checklists, `< 44px` tap targets).
- **Exclude:** stylistic preferences, speculative "could fail if contract
  changes" claims without a reachable trigger, and already-guarded code paths.

### B. Provable dead code
- **Include:** unreachable branches, unreferenced private helpers, unused
  internal exports, orphaned files, and obsolete feature flags or config keys
  with zero live callers or runtime registrations.
- **Exclude:** public package APIs without external-consumer evidence, CLI/entry
  scripts, test fixtures, reflection/dynamic dispatch targets, framework
  lifecycle hooks, and serialization/deserialization handlers.

### C. Overengineering and bloat
- **Include:** single-implementation interfaces or factories with no extension
  point, pass-through wrappers that add no validation or boundary value,
  speculative configuration matrices unused by callers, and needless indirection
  that obscures control flow.
- **Exclude:** justified abstraction boundaries (dependency injection for tests,
  platform adapters, documented plugin contracts, or security boundaries).

### D. Monolithic files and duplication
- **Include:** oversized modules mixing unrelated responsibilities, repeated
  non-trivial business logic blocks across files, and diverging copy-pasted
  implementations that risk inconsistent bug fixes.
- **Exclude:** intentionally concise co-located helpers, generated schemas, or
  small repeated idioms where abstraction would increase coupling.

### E. Stale and fragmented documentation
- **Include:** READMEs or guides citing removed commands, flags, paths, or
  scripts; contradictory architecture notes; broken local doc links; and
  duplicated procedures that have drifted apart.
- **Exclude:** historical changelogs, archived decision records marked
  superseded, and deliberate roadmap items labeled planned or future.

## 3. Adversarial verification and false-positive filtering

Treat every slice worker's candidate as guilty of being a false positive until
proven against actual repository evidence.

Verification checklist for each candidate:
1. **Re-read exact `file:line` source** with surrounding context (guards,
   early returns, types, and error handlers).
2. **Trace callers and entry points** across the repository, including package
   manifests, config files, dynamic imports, string-keyed registries, DI
   containers, CLI entry points, and test suites.
3. **Attempt to disprove the finding:**
   - For bugs: verify inputs can reach the faulty branch without an upstream
     guard or invariant preventing it.
   - For dead code: confirm zero static, dynamic, config, or public-API paths
     reference the symbol or file.
   - For docs: compare documented commands/paths directly against live manifests
     and source files.
4. **Deduplicate and sweep:** merge duplicate cross-slice reports into one
   finding listing all affected `file:line` sites. When a confirmed finding
   exposes a recurring anti-pattern, run a targeted codebase-wide search to
   capture sibling instances in the same audit.
5. **Drop unverified candidates:** omit disproven or speculative candidates from
   the verified findings list and record only the dropped count and top
   rejection reasons in the verification summary.

## 4. Severity, effort, and issue-ready handoff

Classify every verified finding without silently dropping lower-severity items:

| Severity | Criteria |
|---|---|
| **Critical** | Verified data loss, crash, silent corruption, or high-impact logic defect on reachable paths. |
| **High** | Verified functional bug on edge/error paths, severe resource leak, or active divergence across duplicated core logic. |
| **Medium** | Provable dead modules/code, meaningful overengineering or monolithic coupling, or broken primary developer docs. |
| **Low** | Localized dead helpers, minor duplication, or secondary stale documentation. |

Effort estimates:
- **S:** localized fix or removal within one module and its tests.
- **M:** coordinated cleanup or bug fix spanning multiple modules.
- **L:** cross-cutting structural decomposition or documentation consolidation.

Handoff routing (strictly read-only inside this audit):
- **`issue-backlog-authoring`:** convert verified, grouped findings into
  tracked issues with acceptance criteria and dependencies.
- **`refactoring-and-dead-code-removal`:** execute behavior-preserving removal
  of provable dead code, bloat simplification, or monolithic splits against a
  passing test baseline.
- **Targeted defect workflow:** hand off verified `Critical`/`High` runtime bugs
  for reproduction and test-first fixes outside this audit.
