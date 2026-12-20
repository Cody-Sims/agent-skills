# Changelog

All notable changes to this repository are documented here. The format is based
on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project
adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Replay labeled eval controls before calling a model, and report paired task
  wins, losses, repeated wins, and individual assertion regressions.
- Add `local-session-coordination` for independent sessions using one local
  Git repository, with atomic scope claims, dependency-aware backfill, and
  explicit recovery of stale claims.

### Changed

- Document how to design discriminating paired skill comparisons in `AGENTS.md`,
  `CONTRIBUTING.md`, and `docs/evaluations.md`: preregistration, sealed final
  cases, explicit prompt contracts, oracle controls, a reply format that cannot
  fail for unrelated reasons, and reporting every run. A tie, regression, or
  invalid run is a finding, not a reason to change the test.
- Upgrade `browser-ui-verification` and `ui-prototype-exploration` to `1.1.0`.
  Cover local clipping, route-specific readiness, and matched browser
  evidence, and compare complete web and game journeys through approved
  production parity. Retain prior approval artifacts as history.

### Fixed

- Document manual review by a sole maintainer without waiving validation,
  promotion evidence, or automated workflow protections.
- Use the session handoff recorder for a checkpoint-and-pause request instead
  of treating the old checkpoint file as a write destination.
- Review draft specifications by reading the text instead of attempting delivery
  gates. Use the authorized session handoff facility without probing writes to
  checkpoints whose permissions have not been established.
- Keep recovery handoffs in authorized session artifacts or checkpoints.
  Handoff-only requests leave pending edits and unrun delivery gates pending.
- Align the bundled browser UAT checklist with route-specific readiness gates:
  continue independent visual checks without claiming full readiness when a
  required route is blocked.
- Clarify continuation across six skill phase boundaries: approved specifications
  and completed plans no longer stand in for authorized implementation; audit
  and browser workers retain read-only roles while coordinators carry repairs
  through verification. Require evidence-backed, dependency-local blockers and
  resume ready work after worker notifications or session reconciliation without
  generic continue prompts. Add synthetic regression scenarios and update exact
  workflow-pack pins without claiming model uplift. Retain
  historical browser/recovery approval artifacts without applying their verified
  maturity to changed skill trees pending fresh independent review.
- Reject declared Shadow derived output with an empty source list as stale
  provenance; optional collection omission and matching sources remain valid.
- Correct interacting-input reduction and untestable bisect midpoints; account
  for module-load side effects, ambient-credential CSRF, target-specific negative
  controls, current hard constraints, and host-specific instruction scoping.
- Preserve repository ADR conventions and version-bound agreement evidence;
  clarify hosted hard caps, retrieval failures, read-only audits, and worker
  identity/bookkeeping without expanding permissions.
- Fixed approved planning handoffs for already-clear Wayfinder maps with zero
  cycles. Wayfinder 2.1.1 accepts an explicit host-supplied `handoff.at`, retains
  final-cycle time compatibility, and rejects missing, pre-cycle, future-issued,
  or expired approval times. Added focused regression coverage.
- Kept confirmed reclaim fences cleared after later reads and replay, made
  historical progress/receipt no-op journals recoverable under replacement
  leases with separately validated authorization time, and rejected worker
  dispatches occurring after their consolidation dispatch.

### Added

- Record the long-form round 3 comparison, stopped after its development phase
  ([record](docs/provenance/ui-delivery-round3.md)): no final request, skill edit,
  promotion, or approval, and development baselines near ceiling. Document lean
  staging and spend and an oracle review checklist in `docs/evaluations.md`.
- Add 48 invented held-out routing cases (six per skill) to the eight UI skills'
  `routing.json` suites and record a [Haiku routing baseline](docs/provenance/ui-delivery-routing-baseline.md)
  (recall 0.94, precision 0.84, no format-invalid replies, 29.3 credits). Most
  misses were defensible alternatives, so no description changed.
- Record the separate preregistered `skill-eval-design` repair experiment
  ([record](docs/provenance/ui-delivery-oracle-repair.md)). The repaired oracle
  ran to completion and the Haiku gate tied (52.78% to 52.78%, 24 requests,
  8.03 credits), so the strong model did not run and the skill stays
  experimental under its maintainer exception.
- Document phase routing, worker briefs, and replay-before-claim guidance for
  the `ui-delivery` pack in `docs/workflow-packs.md`, with an aggregated,
  anonymized [routing and delegation analysis](docs/provenance/ui-delivery-routing-analysis.md)
  of recent real sessions. Observational only; no skill changed.
- Add six experimental UI skills (`1.0.0`) for design direction, design contracts,
  implementation, rendered critique, game UX, and game runtime verification,
  the experimental `skill-eval-design` skill (`1.0.0`) for preregistered,
  sealed, honestly reported paired skill evaluations, plus the
  `ui-delivery@1.0.0` workflow pack and a read-only critic template.
  On the [preregistered instrument](docs/provenance/ui-delivery.md#frozen-finals),
  `browser-ui-verification`, `ui-design-system`, `game-ui-design`, and
  `ui-design-review` met the paired decision rule. Five did not:
  `game-ui-verification`, `ui-implementation-standards`, `ui-prototype-exploration`,
  `ui-design-direction`, and `skill-eval-design`. Their experimental inclusion
  under a maintainer safety exception is not measured uplift.
  `skill-eval-design` will be repaired and evaluated in a separate preregistered
  follow-up.
- Add an offline evidence-lineage audit to `web-research-and-verification`
  (`1.2.1`), pinned by `research-to-backlog@1.0.1`. It distinguishes shared
  origins from independent corroboration in reviewed, versioned dossiers.
  [Paired live evaluations](docs/provenance/skill-proof-sources.md) preserved
  exact reports and improved acceptance under the specified dispatch budget.
- Add on-demand skill learning from recurring session signals. Stage repairs and
  new skills locally, compare them against the active skill or no skill, and
  record held-out and routing results without changing the active catalog.
- Add six general product-management skills (`1.0.0`, experimental):
  `product-management`, `product-discovery`, `product-market-research`,
  `product-strategy-prioritization`, `product-metrics-experimentation`, and
  `product-launch-planning`. Include research and implementation guidance,
  practical templates, 18 behavior cases, 30 per-skill routing cases, six global
  routing cases, and catalog/contribution metadata. Safety-exception entry is
  maintainer approved; maturity and measured model uplift remain unverified.
- Add six experimental portable skills (`1.0.0`) with evaluation suites,
  contribution evidence, and experimental-entry validation/approval artifacts:
  `issue-backlog-authoring` (#10), `codebase-quality-audit` (#11),
  `ui-prototype-exploration` (#14), `browser-ui-verification` (#15, promoting
  L4), `visual-html-briefing` (#16), and `session-handoff-and-recovery` (#17,
  grounding X2).
- Add two versioned workflow packs (`1.0.0`) with deterministic composition
  evaluation suites: `issue-backlog-delivery` (#13) and `research-to-backlog`
  (#19).
- Add static catalog health diagnostics (`scripts/check-catalog-health.mjs`,
  `npm run catalog:health`) for N6 description collision scoring and N7 Level
  1/Level 2 context budgets, negative boundaries, and reference checks, plus a
  privacy-preserving per-model skill/resource telemetry helper
  (`skills/skill-creator/scripts/session-skill-telemetry.mjs`) (#8).
- Add `docs/custom-agent-patterns.md` with a Skill vs. Workflow Pack vs. Custom
  Agent vs. CI Harness decision guide and four sanitized least-privilege
  custom-agent reference templates (`codebase-auditor`,
  `issue-fleet-coordinator`, `ui-uat-auditor`, and `holistic-supervisor`) (#21).
- Add independent workspace/file/command grading and trusted fixture setup to
  existing behavior evaluations (suite v2/result v3), with bounded redacted
  evidence and backward-compatible legacy text grading.
- Ground all 24 maintained skills' behavior suites in synthetic fixtures or
  trusted setup; add executable oracle controls for empty APIs, false-green
  tests, and another owner's staged changes. Human judgments remain pending.
- Added a research-backed feature opportunity roadmap covering skills, workflow
  packs, catalog and evaluation tooling, and operational discovery work.

### Changed

- Update `skill-creator` (`1.4.2`) to tally verified request lineages from
  bounded history snapshots without counting forks as independent evidence.
  In a live comparison, both versions produced identical reports; the new
  helper met the explicit dispatch budget in all four held-out pairs.
- Codify twelve cross-layer reliability, state-integrity, external-limit, and
  ergonomics defect classes across four skills:
  - `code-review` (`1.5.0`): expand `SKILL.md` and
    `references/review-checklist.md` with cycle-safe transitive graph walks,
    symmetric prose-vs-state staleness and full-clause negation guards,
    deterministic action synthesis/quarantine, strict-key/writeability/asset
    parity, non-hollow entity creation, cross-layer allowlist/capability
    parity, explicit `!== undefined` unlinks, draft/URL-flag hygiene, and
    future-override reconciliation.
  - `systematic-debugging` (`1.6.0`): extend multi-pass cross-layer tracing in
    `SKILL.md` and `references/root-cause-tracing.md` to verify authoritative
    state stores, future dated overrides, live upstream limits vs mocks,
    build-output freshness, allowlist/capability skew, and graph/negation
    precedence.
  - `verification-discipline` (`1.4.0`): strengthen `SKILL.md` and
    `references/seam-and-fixture-credibility.md` to pair offline mocks/E2E with
    bounded live upstream smoke probes, bounded live-model quality audits,
    strict-key/writeability and non-hollow creation proofs, and direct desktop/
    mobile theme screenshot inspection.
  - `codebase-quality-audit` (`1.1.0`): expand Lens A in `SKILL.md` and
    `references/audit-rubric.md` to sweep whole repositories for all twelve
    systemic cross-layer defect patterns (transitioning experimental maturity
    status to `unverified` pending re-review).
  - Refresh dependent pack versions (`feature-delivery@1.7.0`,
    `safe-refactor@1.8.0`, `release-readiness@1.7.0`), registry v5, pack suite
    digests, tests, and docs.
- Strengthen cross-layer seam testing, messy-fixture credibility, and default
  adversarial completion review across five skills:
  - `verification-discipline` (`1.3.0`): require cross-layer producer ->
    serializer -> cache -> validator -> renderer seam coverage, realistic messy
    fixtures, and rejection of green assertions on silent downgrades or broken
    fallback labels, with a dedicated `references/seam-and-fixture-credibility.md`.
  - `test-driven-development` (`1.4.0`): require an end-to-end seam test and a
    messy-state regression test alongside unit tests for multi-layer features
    and fixes, expanded in `references/test-design.md`.
  - `verification-before-completion` (`1.4.0`): add a default adversarial
    read-only `rubber-duck` / 6-point seam gate before claiming multi-layer
    changes complete.
  - `code-review` (`1.4.0`): add the 6-point cross-layer seam and messy-fixture
    review checklist to `SKILL.md` and `references/review-checklist.md`.
  - `systematic-debugging` (`1.5.0`): require a multi-pass cross-layer trace
    (cached artifacts, deployment skew, silent fail-closed downgrades,
    duplicated codepaths) for recurring bugs in `SKILL.md` and
    `references/root-cause-tracing.md`.
  - Refresh dependent pack versions (`feature-delivery@1.6.0`,
    `safe-refactor@1.7.0`, `release-readiness@1.6.0`,
    `issue-backlog-delivery@1.1.0`), registry v5, pack suite digests, behavior
    evaluations, and contribution evidence manifests.
- Improve `wayfinder-planning` (`2.2.1`) routing description to front-load
  user-intent vocabulary (multi-session open questions, unknowns, and research
  spikes before writing a spec) while retaining Wayfinder/fog-of-war/frontier
  terms and negative boundaries; add non-jargon positive and near-miss routing
  cases to `evals/routing.json` and `evals/skills/wayfinder-planning/routing.json`.
- Update `skill-creator` (`1.4.1`) to emphasize intent-first, non-jargon
  descriptions, Level 1 catalog budget awareness, and non-jargon routing prompts,
  and sync `DEFAULT_CANONICAL_SKILLS` in
  `skills/skill-creator/scripts/session-skill-telemetry.mjs` to all 30 canonical
  skills.
- Harden `web-research-and-verification` (`1.2.0`, #6) with parallel search
  budgeting/backoff, non-retry open-access fallbacks for HTTP 403/406
  publishers, and an explicit pre-corroboration trigger for
  `references/source-hierarchy.md`.
- Upgrade `parallel-worktree-delivery` (`1.4.0`, #7) with rolling slot backfill
  for unblocked file-disjoint streams and compact inline worker gate contracts.
- Calibrate lifecycle routing descriptions and conditional reference triggers
  across `codebase-exploration` (`1.3.0`), `systematic-debugging` (`1.4.0`),
  `verification-before-completion` (`1.3.0`), `code-review` (`1.3.0`),
  `test-driven-development` (`1.3.0`), and `copilot-cloud-agent` (`1.2.0`)
  (#5, #9).
- Extend `git-and-pr-workflow` (`1.3.0`, #12) with PR review-thread resolution,
  integration-to-protected-main promotion PR checks, and Git-portable bulk
  stale-worktree safety audits.
- Extend `skill-creator` (`1.4.0`, #8, #20) with cross-model skill/reference
  telemetry scoring and L1 repeated-ask workflow harvesting in
  `references/session-audit.md`.
- Broaden roadmap opportunity `N2` (`docs/product/feature-opportunities.md`) to
  include slow/bloated CI and test-suite latency optimization, sync promoted
  status notes for `N6`, `N7`, `X2`, `L1`, and `L4`, and bump
  `verification-discipline` (`1.2.0`, #18) with a slow-test pruning invariant
  guard.
- Bump `feature-delivery` (`1.5.0`), `safe-refactor` (`1.6.0`), and
  `release-readiness` (`1.5.0`) pack bindings and update `registry/skills.json`
  for all 30 skills and 6 packs.
- Strengthen depth, anti-early-stopping, zero-silent-deferral, and parallel
  fan-out across `code-review` (1.2.0, with conditional
  `references/exhaustive-audit.md`), `systematic-debugging` (1.3.0),
  `codebase-exploration` (1.2.0), `planning-and-task-breakdown` (1.3.0),
  `parallel-worktree-delivery` (1.3.0), `security-review` (1.2.0), and
  `verification-before-completion` (1.2.0). Bump `feature-delivery` (1.4.0),
  `safe-refactor` (1.5.0), and `release-readiness` (1.4.0) pack bindings.
- Remove Wayfinder's token caps, token reserves, and token-based checkpoint
  triggers. Token usage is optional telemetry, not an autonomous-work limit;
  preserve time/call safeguards and claim-recovery requirements.
- Added partial-write state reconciliation to test-first implementation and
  debugging, verified skill-loading and messaging capability contracts for
  workers, schema-aware resumable task ledgers, and whole-range delivery
  preflight before readiness or publication.
- Added bounded, privacy-preserving raw session-event audit tooling with
  explicit time windows, execution-context attribution, deduplication, coverage
  limits, and separate transport and shell outcomes. Fixture checks do not
  establish model uplift, expected test-red intent, or billed-usage savings.
- Updated exact skill versions and the `feature-delivery`, `safe-refactor`,
  and `release-readiness` packs to 1.3.0 for their revised dependencies.
- Update 16 skill versions and exact pack bindings; `feature-delivery` and
  `release-readiness` are 1.3.1, and `shadow-architecture-suite` is 1.1.1.
  Keep all maturity records unverified and comparisons unset.
- Correct `safe-refactor` 1.4.0 to use passing baselines/characterization rather
  than a mandatory TDD detour. Keep changed-behavior work in a separate tested
  workflow and retain review and verification gates.
- Make Implementation-agent delegation proportional to independent scope and
  risk; keep continuous traces local and read-only worker persistence owned by
  the coordinator.
- Require Node.js 22.6 or later for native TypeScript evaluation fixtures.
- Completed contribution records for the earlier ten streamlined skills with
  specific safety/compliance exception requests and existing expertise sources.
  These are not fabricated comparisons, human approvals, or evidence of runtime
  or usage uplift.
- Added a conditional, research-linked session-audit procedure to `skill-creator`
  1.2.0 with backend-specific history queries, explicit trace coverage, private
  evidence boundaries, synthetic-control separation, and matched-run requirements.
- Clarified `codebase-exploration` 1.1.1 to discover optional paths before reading,
  reuse confirmed absence, and distinguish denied reads from missing guidance.
  Clarified `parallel-worktree-delivery` 1.1.1 to retain checkout ownership when
  historical session identities are not addressable worker handles.
- Updated `safe-refactor` to 1.2.1 for its exact exploration dependency. Added
  four generic behavior scenarios and requested safety contribution exceptions;
  no model uplift, usage savings, or completed independent review is claimed.
- Streamlined the remaining 20 skills with scoped workflows, conditional
  reference reads, bounded outputs, and explicit stop/handoff contracts.
  Retained safety, ownership, evidence, and lifecycle invariants; added behavior
  and routing scenarios without claiming unmeasured model or usage uplift.
- Updated exact-version composition dependencies: `feature-delivery`,
  `safe-refactor`, and `release-readiness` are 1.2.0;
  `shadow-architecture-suite` is 1.1.0. Updated executable install examples.
- Marked revised experimental skills' maturity as unverified pending evidence
  for their new trees. Preserved historical artifacts and approval records;
  did not relabel stale approvals as current or change declared tiers.
- Shortened `codebase-exploration`, `planning-and-task-breakdown`,
  `verification-before-completion`, and `skill-creator` to explicit, scoped
  workflows suitable for GPT models in Copilot. Added exploration stop rules,
  exclusive validation-resource ownership, nonempty worker handoffs, and reuse
  of inspected post-change evidence without weakening required gates.
- Updated `feature-delivery`, `safe-refactor`, and `release-readiness` to 1.1.0
  for their exact-version skill dependencies. Added efficiency behavior and
  routing scenarios; structural checks do not establish runtime or usage gains.
- Wayfinder now continues safe frontier work automatically with one claim at a
  time, protected budgets and reserves, substantive stop conditions, and
  automatic clear-map handoff while retaining its plan-only and safety
  boundaries.
- Bound verified maturity evidence to a unique, self-typed artifact for the
  current complete skill tree, rejecting duplicated, relabeled, or stale
  evidence during registry generation.
- Hardened the Wayfinder recovery checker with map-scoped targets, recoverable
  pending actions, revisioned external actions, uniform mutation replay keys,
  post-release read fences, strict RFC 3339 timestamps, checked revisions,
  bounded inputs and journals, coherent progress history, and compact
  hash-and-delta transitions.
- Tightened Wayfinder autonomy and recovery traces to millisecond timestamp
  precision, pre-consolidation worker barriers, inspected stopped cycles,
  trusted UTF-8 token accounting, a capped coherent journal with mandatory
  operation-input fingerprints, durable mutation receipts, canonical
  multi-ticket restart reconstruction, and post-confirmation replay fences.

## [0.2.0] - 2026-08-24

### Added

- Experimental `shadow-observe`, `shadow-dream`, and `shadow-drift` skills with
  bounded observation inventory and graph-validation scripts, direct tests,
  behavior and routing evaluations, and distinct current-state, future-state,
  and read-only drift responsibilities.
- Versioned `shadow-architecture-suite` composition pack with the linear
  observe-to-dream-to-architecture-to-drift lifecycle, explicit human approval
  before decision recording, and adjacent handoff and near-miss evaluation.
- Experimental `agent-tool-interface-design` skill for choosing and benchmarking
  CLI, direct MCP, constrained code-execution, and code-over-MCP interfaces,
  with Wayfinder discovery, `.shadow` decision handoff, and explicit sandbox,
  credential, state, recovery, and portability boundaries.
- Experimental `wayfinder-planning` skill for charting, resuming, and replanning
  long-running ambiguous work through claim-first Wayfinder maps, fog of war,
  frontier decision tickets, and explicit handoffs to specification and task
  planning without crossing into implementation or delivery.
- Deterministic Wayfinder recovery trace conformance checker and fixtures for
  revision, lease, durable-block, human-unblock, progress-idempotency, external
  receipt, reclaim-inspection, duplicate-action, and frontier semantics.
- Experimental `copilot-cloud-agent` skill for launching and monitoring genuine
  GitHub-hosted tasks, explicitly selecting GPT-5.6 Sol, verifying observed task
  metadata and pull-request artifacts, and distinguishing cloud model controls
  from unsupported reasoning-effort and context-window requests.
- Zero-dependency Node.js 22 `skill:create` scaffolder with deterministic
  portable skill output, optional resource placeholders, per-skill behavior and
  routing fixtures, preflight path and conflict safety, rollback, validation,
  advisory overlap review, documentation, and snapshot-like tests.
- Experimental `parallel-worktree-delivery` and `verification-discipline` skills,
  migrated from Pokemon Web with portable guidance, explicit overlap boundaries,
  immutable provenance, and safety-exception contribution evidence.
- Prioritized catalog backlog covering behavior and routing evaluations,
  discovery metadata, maturity policy, cross-runtime validation, workflow packs,
  provenance, and a bounded two-agent continuous learning and improvement
  architecture for local and Copilot cloud execution.
- Architecture decision defining separate learning and improvement agents,
  approval and evaluation gates, protected governance surfaces, cloud execution,
  audit, budgets, stop conditions, and rollback.
- Copilot cloud setup workflow that provisions Node.js 22 with read-only
  repository access and verifies the catalog, tooling tests, and generated
  registry before delegated work begins.
- Separate learning and improvement custom agents with minimal tool sets,
  approval and lease requirements, protected-path boundaries, and draft pull
  request evidence contracts.
- Strict learning-proposal and improvement-result contracts with deterministic
  refusal scenarios for duplicate, uncited, untestable, stale, multi-item,
  permission-expanding, regressed, and incomplete agent output.
- Implementation custom agent with focused read-only exploration and review
  specialists, Copilot CLI built-in agent routing, incremental editing, and
  executable validation requirements.
- Continuous-improvement issue and pull request templates, serialized GitHub
  queue transitions, approval-bound leases, merge-only completion, CODEOWNERS,
  versioned policy and schemas, deterministic validation tooling, and tests.
- Manual Copilot cloud pilot runbook covering proposal, approval, claim,
  delegation, review, cancellation, shutdown, and rollback.
- Protected `copilot` setup environment with static least-privilege workflow
  contract checks.
- Versioned continuous-improvement graduation thresholds, pilot report schemas,
  distinct evidence-count validation, maintainer approval gates, and report
  template.
- Architecture decision selecting repository-versioned GitHub Agentic
  Workflows for future recurring orchestration while schedules remain gated.
- Read-only recurring planner with fail-closed enablement, deterministic
  dependency selection, active-lease exclusion, cadence, proposal, and monthly
  budget gates.
- Sanitized post-merge drift detection for behavior, routing, cost proxies,
  runtime compatibility, and lifecycle staleness with stable corrective-proposal
  fingerprints and strict identity matching.
- Immutable commit pins for every GitHub Action used by validation, Copilot
  setup, and continuous-improvement control workflows.
- Versioned behavior-evaluation schemas and pilot suite, isolated comparative
  runner, subprocess adapter protocol, objective and human grading records,
  token and duration metrics, safe fixtures, and a synthetic smoke command.
- Versioned routing suite and result schemas, repeated isolated adapter trials,
  training and validation splits, activation, precision, recall, collision,
  token, timing, catalog-wide active-skill coverage, and confusion reports.
- Provenance-bound measured routing threshold policies with explicit adapter and
  model identity and nonzero failure on recall, precision, or collision
  regressions.
- Contribution evidence manifests and pull-request enforcement requiring real
  expertise sources plus measured uplift or an approved safety/compliance
  exception for every changed skill.
- Tier lifecycle policy, registry v2 maturity evidence and evaluation dates,
  one-step promotion and evidence-backed demotion enforcement, and pull-request
  comparison against the base registry.
- Registry v3 discovery metadata for every skill, including category, tags,
  typed inputs and outputs, risk, runtime compatibility, relationships, and
  example prompts, plus deterministic command-line filters.
- Registry v4 lifecycle and provenance metadata for every skill, including
  immutable origins, matching licenses, scheduled review, replacement
  validation, removed tombstones, and guarded external identity changes.
- Registry v5 workflow pack metadata with strict schemas, three version-pinned
  initial packs, continuous ordered handoff validation, deterministic
  normalization, compatibility and conflict validation, strict historical
  baseline checks, and semver-guarded pack lifecycle transitions.
- Transactional exact-version workflow pack install, check, uninstall, and
  selection reporting with conflict preflight, shared-skill retention,
  multi-target rollback, and recoverable target-local journals.
- Versioned composition suites for all workflow packs with exact-member routing,
  ordered-handoff and adjacent near-miss coverage, deterministic context byte
  and complete member-tree accounting, correctness-bound status, shared hardened
  adapter launch and cleanup, isolated trial homes, strict result artifacts, and
  a fixture-only public smoke with separate structural precommit and exact-commit
  provenance modes.
- Install receipt v3 with catalog and pack selections, source identity, registry
  digest, exact selected skill versions, per-file ownership hashes, safe v1/v2
  migration, and receipt-last transaction commits.
- Versioned cross-runtime smoke schemas and a bounded non-interactive runner for
  Claude Code, GitHub Copilot, and OpenAI Codex, with deterministic public
  fixture adapters, validated reports, and explicit hosted-runtime skips.

### Security

- Evaluation adapters now use an explicit environment allowlist, suppress
  process output on failure, cap output and workload sizes, isolate regular
  expressions in terminable workers, and persist only generic assertion
  evidence.
- Runtime smoke adapters use isolated homes, bounded subprocesses, an explicit
  environment allowlist, strict response evidence, and reasoned skips so
  unavailable licensed or hosted products cannot become false passes.
- Runtime smoke requests no longer expose expected evidence; reviewed adapter
  identities bind ID, kind, and entrypoint digest, fixture sources reject
  symlink escapes, unavailable hosts skip every host-dependent check, and POSIX
  process-group timeouts terminate descendants before cleanup.
- Runtime smoke adapter identities now bind the safe executable shape, complete
  normalized argument list, and environment allowlist. Timeout cleanup polls
  the process group through `ESRCH` and fails on bounded cleanup expiry or
  `EPERM` instead of removing temporary roots while descendants may remain.
- Runtime smoke launches now require an absolute native executable or the exact
  current Node executable, reject shebang/PATH and interpreter-control
  environment injection, bind actual environment values in result launch
  digests, bound stderr as well as stdout, and finalize descendants on every
  subprocess outcome.
- Runtime smoke cleanup now applies one deadline to direct-child closure and
  process-group verification, and preserves the isolated workspace with a safe
  operator-cleanup path whenever process termination cannot be confirmed.
- Evaluation and routing artifacts now reject unsafe counters and inconsistent
  metrics, bind contribution evidence to committed suite and skill hashes, and
  require local expertise sources and completed human review.
- Installer checks now detect receipt tampering, source and catalog drift,
  duplicate or escaping destinations, and modified or unmanaged files before
  mutation.
- Pack transactions now use exclusive target locks, strict receipt v3 selection
  validation, immediate pre-rename state checks, receipt-bound recovery plans,
  atomic terminal cleanup handoff, and fail-closed rollback preservation.
- Existing operation locks now always require explicit operator removal;
  transaction roots carry ownership markers, and recovery rejects recomputed
  plans that omit any required write or prior-owned removal.
- Transaction finalization now revalidates the owner token, terminal journal
  state, and journal digest before root handoff and recursive cleanup, preserving
  replacement directories and symlink swaps.
- Default-source pack uninstall now verifies existing receipt ownership against
  its immutable Git commit and requires that commit to be an ancestor of verified
  `HEAD`, fixing CLI uninstall while preserving fail-closed handling for foreign,
  orphaned, forged, or commit-inconsistent receipts.
- Crash recovery for immutable v2 receipts now uses the reconstructed historical
  full-catalog resource plan instead of comparing prior ownership to descendant
  catalog bytes.
- Default-source receipts now reject dirty tracked or untracked catalog bytes
  and registry/resource mismatches before claiming `HEAD`; custom sources use a
  non-immutable `local-unverified` identity, and foreign v1 receipts cannot
  establish ownership.
- Lifecycle comparisons now normalize repository URLs and protect first-party,
  external, kind-change, removal, and tombstone transitions. Review validation
  rejects future dates, intervals over one year, and unscheduled external or
  compatibility-sensitive skills.
- Removed tombstones cannot silently reactivate. Default receipt verification
  records the exact verified commit without a second `HEAD` lookup and uses
  NUL-delimited Git tree paths so non-ASCII names remain exact.
- Default installs cryptographically bind the buffered resource set, file
  contents, skill versions, and registry digest to the verified commit, closing
  mutate-collect-restore attribution races.

### Changed

- **Breaking:** Hardened Wayfinder recovery conformance for open-only external
  actions, explicit block history, validated blocker DAGs, and pending-action
  fences. Reclaim traces now use bounded `lease_duration_ms` instead of
  `lease_duration_seconds`. Schema-v1 traces now require one stable `map_id`,
  offset-qualified timestamps, valid claim intervals, closed-state consistency,
  and lifecycle fences for every modeled mutation.

- **Breaking:** Narrowed `shadow-architecture` 2.0.0 routing to `.shadow` setup,
  approved decision lifecycle, compatibility maintenance, supersession, and
  rendering. Observation, future-state design, and drift checks now route to
  their dedicated experimental skills.
- Removed host-specific invocation frontmatter from five canonical skills and
  patch-bumped them so the complete catalog passes the portable profile.

## [0.1.0] - 2026-07-24

### Added

- Initial portable Agent Skills catalog targeting Claude Code, GitHub Copilot,
  and OpenAI Codex, with skills under `skills/<name>/SKILL.md`:
  - `code-review`
  - `codebase-exploration`
  - `documentation-maintenance`
  - `external-skill-review`
  - `git-and-pr-workflow`
  - `planning-and-task-breakdown`
  - `refactoring-and-dead-code-removal`
  - `repository-agent-bootstrap`
  - `requirements-and-spec-writing`
  - `security-review`
  - `shadow-architecture`
  - `skill-creator`
  - `systematic-debugging`
  - `test-driven-development`
  - `verification-before-completion`
  - `web-research-and-verification`
- Frontmatter contract in `schemas/skill.schema.json` restricting `SKILL.md` to
  the portable open-standard fields plus a small documented extension set.
- Tooling: `scripts/validate-skills.mjs` (frontmatter and structure validation
  with `--profile portable|repository`, `--format text|json`, and `--changed`),
  `scripts/manage-skills.mjs` (install, check, uninstall, list), and
  `scripts/generate-registry.mjs`, with shared modules under `scripts/lib/`.
- Generated catalog registry at `registry/skills.json`.
- npm scripts: `validate`, `install:agents`, `check:agents`, `uninstall:agents`,
  `list`, and `test`.
- Tooling tests under `tests/`.
- Documentation: `README.md`, `AGENTS.md`, `CONTRIBUTING.md`, `SECURITY.md`,
  `docs/authoring-guide.md`, `docs/compatibility.md`, and the source-of-truth
  research reports under `docs/research/`.

[Unreleased]: https://github.com/Cody-Sims/agent-skills/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/Cody-Sims/agent-skills/releases/tag/v0.1.0
