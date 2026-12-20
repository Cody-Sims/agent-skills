# Workflow packs

Workflow packs describe complementary, independently installable skills without
merging their instructions. `registry/packs.json` is the maintainer-authored
source. `schemas/packs.schema.json` defines its strict contract. The registry
generator validates and normalizes the manifest into `registry/skills.json`
schema version 5.

`manage-skills.mjs` installs, checks, and uninstalls exact-version pack
selections transactionally. Versioned suites under `evals/packs/` evaluate
composition routing, ordered handoffs, adjacent-member near misses, out-of-pack
requests, and combined context accounting.

## Install and selection behavior

Use a pack name or exact `name@version`:

```bash
npm run install:pack -- feature-delivery@1.7.2
npm run install:pack -- issue-backlog-delivery@1.1.1
npm run install:pack -- research-to-backlog@1.0.3
npm run check:pack -- feature-delivery
npm run uninstall:pack -- feature-delivery
```

The underlying CLI accepts repeated `--pack` options and `--target`, `--agent`,
or `--dir` exactly as full-catalog operations do. It does not resolve versions
over the network. Unknown, removed, version-mismatched, conflicting, or
member-version-mismatched packs fail before mutation. `list` reports available
packs and the target receipt's catalog and pack selections; `list --pack NAME`
reports that pack's exact members.

`safe-refactor@1.8.1` follows exploration, refactoring, review, and completion
verification. Refactoring starts from a passing baseline and any needed
characterization, not an artificial failing new-behavior test. Actual defects
or behavior changes leave this pure-refactor chain for an appropriate tested
workflow. TDD remains part of `feature-delivery`.

`issue-backlog-delivery@1.1.1` chains `issue-backlog-authoring`,
`planning-and-task-breakdown`, `parallel-worktree-delivery`,
`verification-before-completion`, and `git-and-pr-workflow` for end-to-end
tracker backlog execution; see [`docs/custom-agent-patterns.md`](custom-agent-patterns.md)
for an optional `issue-fleet-coordinator` custom-agent template.

`research-to-backlog@1.0.3` chains `web-research-and-verification`,
`requirements-and-spec-writing`, `visual-html-briefing`, and
`issue-backlog-authoring` to turn cited discovery into scannable review
briefings and deduplicated backlog issues.

Receipt v3 records a full-catalog boolean, a sorted pack-name-to-version map,
the exact union of selected skill versions and resources, source identity,
registry digest, and ownership hashes. Installing a pack adds its selection.
Uninstalling a pack removes only that selection. A shared skill remains while
the full catalog or another selected pack requires it.

### Website and game UI

`ui-delivery@1.0.0` is for design-forward work. The exact member sequence is
`ui-design-system` -> `ui-design-direction` -> `ui-prototype-exploration` ->
`ui-implementation-standards` -> `ui-design-review` ->
`verification-before-completion`. Reuse an existing design contract if
available. Prototype selection and production implementation still require
their own authorization. For a scoped repair, use the implementation and
verification skills directly instead of starting the whole pack.

The pack is linear. Select the supporting skills separately: use
[`game-ui-design`](../skills/game-ui-design/SKILL.md) before game prototypes
where focus or player flows are being designed. Between implementation and
review, gather fresh evidence with
[`browser-ui-verification`](../skills/browser-ui-verification/SKILL.md) for
DOM surfaces, [`game-ui-verification`](../skills/game-ui-verification/SKILL.md)
for engine-rendered surfaces, or both for a hybrid change. The runtime
verifiers have tool prerequisites and are not installed with the pack.
Neither verifier is replaced by `ui-design-review`.

### Phases and worker briefs

Re-check routing whenever the work changes phase, even if the request does not
repeat a skill name. Match the deliverable, not the project:

| Deliverable | Skill |
|---|---|
| Critique of existing rendered UI, no edits | `ui-design-review` |
| Shared tokens, breakpoints, type scale, design contract | `ui-design-system` |
| Differentiated directions for a new surface | `ui-design-direction` |
| Structural alternatives to compare before choosing | `ui-prototype-exploration` (`game-ui-design` for game flows) |
| Approved layout or component repair | `ui-implementation-standards` |
| Rendered DOM evidence in a browser | `browser-ui-verification` |
| Engine input, focus, and frame evidence | `game-ui-verification` |
| Completion claim | `verification-before-completion` |

For a request to repair or polish an existing screen, record preserve versus
redesign first. Build alternatives only when the user asks for structural
options; confirm scope when it is ambiguous and exploring would fan out work.

Subagents run in isolated contexts and do not inherit the parent's skills.
Each worker brief states:

```text
Phase: audit | implement | verify
Domain skill: <exact skill name>; load it in your own context and report
  loaded, unavailable, or already present
Scope: <owned routes and files; no-write boundaries>
Required evidence: <served revision and environment, viewport or profile,
  screenshot inspected with one observation, console and failed-request
  result, pass, fail, blocked, or not-run per requested state>
Return: <matched conditions, failures, untested states>
The coordinator verifies the integrated result; do not claim it.
```

Name the skill only for workers whose phase needs it, and inspect the returned
evidence rather than the name. Load a skill once per context and revision;
reload in a new worker, after compaction, or after a version change.

Before reporting a UI issue fixed or live, replay the original failing action
on the exact build and environment, including already-persisted state, and keep
local, hosted, and authenticated results separate. If that check did not run,
report the change as deployed, not verified. The
[routing analysis](provenance/ui-delivery-routing-analysis.md) records why.

## Transaction boundary

Each target is fully preflighted before writes. Existing files may be replaced
or removed only when a valid trusted receipt owns their current hashes.
For the default source, v2/v3 receipt ownership is accepted only after its
repository, immutable commit, committed registry digest, exact selection,
skill versions, resource set, and resource hashes are reproduced from Git.
The receipt commit must also be an ancestor of the already verified current
`HEAD`; an object that merely exists in the local Git database is insufficient.
This permits safe removal after repository `HEAD` advances without reducing
identity checks to repository-only trust. Foreign or forged receipts fail closed.
Recovery of an immutable v2/v3 receipt derives its prior-owned resource plan
from that historical commit; it does not substitute current catalog bytes.
If the current registry changes the selected pack version, uninstall still
requires a checkout whose pack version exactly matches the receipt.
An exclusive target-local operation lock is acquired before recovery or
preflight and retained through transaction finalization. Any existing lock,
including one whose recorded owner appears dead, fails closed. The operator must
inspect and remove it explicitly only after proving no manager operation remains
active; the installer never reclaims locks automatically.
Resources and a strict journal are staged under the target-specific
`.agent-skills-transaction` path. Receipt-owned paths are backed up, resources
are applied, and the receipt is committed last. Every destination is
revalidated against its preflight absence or receipt-owned hash immediately
before replacement. Transaction and cleanup roots carry explicit ownership
markers. A root that already exists or appears after preflight is preserved
unchanged unless ownership by the current or a validated prior transaction can
be proven. A command failure rolls the target back.

Recovery binds journal operations to the validated prior receipt and the staged
next receipt, current registry digest, exact selection, and resource hashes.
The derived operation set requires one write for every next resource and one
removal for every prior-owned resource absent from the next receipt.
Self-consistent or recomputed journal hashes alone do not establish ownership.
Valid active transactions roll forward to the trusted receipt plan. Terminal cleanup is
handed off atomically to `.agent-skills-transaction-cleanup`; cleanup failure
does not attempt rollback after logical commit. Malformed, foreign, forged, or
otherwise unverifiable state fails closed with a manual inspection action.
Immediately before the active-root rename and immediately before recursive
cleanup deletion, finalization revalidates the owner token, terminal journal
state, and exact journal-file digest. Root replacements and symlink swaps are
preserved and fail closed.

Multi-target commands preflight every target before mutating any. If a later
target fails, prior targets are rolled back in reverse order. This design claims
command-failure rollback and crash recovery boundaries. It does not claim
instantaneous atomicity across filesystems or targets.

## Contract

Each active pack records:

- a lowercase slug, pack semver, and factual description;
- exact skill names and skill semvers;
- ordered handoffs with explicit transition conditions whose distinct endpoints
  are included members;
- conflicting skill names;
- an install policy requiring exact versions, conflict rejection, and explicit
  compatible runtimes.

The manifest also has a `removed` map for immutable pack tombstones. Unknown
properties are rejected throughout the schema.

## Validation

Validate all composition suites before committing, without launching an adapter:

```bash
npm run pack:validate
```

This command selects named `structural` mode. Structural artifacts have
`sourceCommit: null`, `provenance.valid: false`, and are never promotion
evidence. Run the public deterministic fixture smoke in the same precommit mode:

```bash
npm run pack:smoke
```

After the suites exist in an immutable commit, CI uses explicit provenance mode:

```bash
npm run pack:validate:provenance -- --source-commit "$GITHUB_SHA"
npm run pack:smoke:provenance -- --source-commit "$GITHUB_SHA"
```

Omitting both mode flags resolves `HEAD` through argument-safe Git and selects
provenance mode. `--source-commit` requires a full lowercase 40-character SHA.
It must equal `HEAD` unless `--allow-ancestor` is supplied explicitly. The
ancestor policy permits only an ancestor whose registry, suite, and every
member blob are byte-identical to the current inputs.

The smoke filters adapter-visible discovery metadata to the selected pack's
exact member names and versions. Requests contain the prompt, opaque case ID,
trial number, pack identity, and filtered catalog. They do not contain expected
or excluded routes, case kind, handoff labels, or thresholds. Returned routes
outside the pack fail closed.

Artifacts bind the complete suite and registry v5 byte counts and SHA-256
digests and path, source commit, exact pack definition and member versions,
complete member-tree digest, reviewed adapter policy, actual normalized launch
digest, every case and trial, summaries, confusion, and handoff coverage.
Validation reproduces registry, suite, and member blobs from the full externally
supplied source commit SHA. A missing historical suite is a hard failure. Suites
never embed their own commit.
Measured context fields report member count, serialized
discovery-catalog UTF-8 bytes, combined `SKILL.md` UTF-8 bytes, and on-demand
resource UTF-8 bytes separately from adapter-reported input tokens.

`pack:smoke` is fixture evidence. It does not execute a vendor host and is not
promotion evidence. Composition thresholds remain `null` until repeated real
hosted baselines support a separately reviewed suite and adapter identity.
A completed run passes only when every trial selects exactly the expected route
set and no excluded route, including empty selections for negative cases.
Incorrect trials write a `fail` artifact and make the CLI exit nonzero.
Execution or integrity failures terminate without writing a passing artifact.
Each trial receives isolated home, configuration, cache, and temporary
directories. Cleanup uncertainty preserves the trial root for operator action.

## Evidence boundary

Historical exact-provenance evidence at commit
`62835884e25fb1e06bba52216d0ca51b92e8ca91` does not verify the current
pack definitions or member trees. Current precommit checks are structural;
exact-provenance runs require matching committed bytes. Deterministic smoke
executes no vendor host and is not promotion evidence. Hosted composition
baselines and non-null thresholds remain follow-up work.

`npm run registry` and `npm run registry:check` reject:

- unknown, duplicate, inactive, or version-mismatched members;
- duplicate handoffs or handoffs with self, missing, or external endpoints;
- cycles, branches, merges, disconnected chains, or members omitted from the
  single declared workflow sequence;
- included skills that conflict in either direction through discovery metadata;
- declared conflicts that are also members;
- members not marked compatible with every runtime required by the pack policy;
- changed pack definitions without a strictly higher pack semver;
- silent removal, never-active tombstones, pack reintroduction, or changed
  removal tombstones.

Normalization sorts packs, members, conflicts, required runtimes, and tombstone
keys by code point. Handoff order is preserved because it expresses workflow
sequence.

Registry versions 1 through 4 remain valid `--previous` comparison baselines.
For pack transition validation, each legacy registry is treated as having no
active packs and no removed packs. A v5 candidate therefore cannot introduce a
removal tombstone from a v1-v4 baseline because that pack was never active in the
immediately previous registry.

For v5-to-v5 comparisons, transition validation uses both registries' pack state.
Changed definitions require a strictly higher pack semver. Removing an active
pack requires a tombstone that preserves its version. Existing tombstones must be
preserved unchanged, and removed packs cannot be reintroduced as active.
