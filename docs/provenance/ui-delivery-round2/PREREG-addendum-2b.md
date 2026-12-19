# Round-2 preregistration addendum 2b: runner revisions after independent audit

Written after the development outcomes were seen and **before any final-phase
request**. It does not change any skill tree, suite, case, assertion, model,
request budget, replicate count, void threshold or decision rule of addenda 1
and 2. It records that the instrument named "runner v2.1" in addendum 2 was
revised several times after independent audits, and what the frozen
instrument is.

## Why the instrument changed

Six independent audits of the runner, the evidence-staging tools and the
launch helpers were run before freezing. Five returned NO-GO with real defects;
the sixth returned NO-GO on one mutation-test gap only. No audit used or
depended on a final-phase result, and no final request has been made.

| Audit | Verdict | Material findings (all fixed before freezing) |
|---|---|---|
| v2.1 | NO-GO | A nonce split across lines escaped framing detection and could score; grading ran before both replies were classified; unfinished literal fences rejected valid framing; a conflicting batch flag was untested. |
| v2.1b | NO-GO | Underscore-wrapped and numbered-table-continued nonce forms escaped; a closed literal marker plus unrelated data could synthesise a marker; no test caught runner-file drift after sealing; a score-metadata heuristic missed `score:2`. |
| v2.1c | NO-GO | Numbered wraps with non-ASCII spacing escaped; evidence staging did not require the frozen intent, seal or gate role; a voided pair beside a question-bearing case broke review and staging; review exports were not bound to a run instance; role headings in Markdown passed the blind scanner; the launcher could print a credential on a failed acquisition and did not bind a job to its manifest. |
| v2.1d | NO-GO | Role headings with a spaced dash reached reviewers; the funded child did not verify exact manifest bytes; full offline preflight ran only after the credential read; 17 of 38 new mutations survived shipped tests; the runner hard-coded four cases per final suite while the final suites have twelve. |
| v2.1e | NO-GO | Quoted or list-wrapped role headings still reached reviewers; stock tests did not exercise the launcher-to-child handoff (15 of 33 new mutations survived). |
| v2.1f | NO-GO (one finding) | All closures verified, production-flow rehearsal passed, 124 of 125 mutations killed; one survivor (removal of NFKC normalisation before role-heading detection) lacked a runner-side test. Closed by a test-only change (v2.1g) that the coordinator verified by mutation replay; the production bytes did not change. |

## The frozen instrument (runner v2.1g)

- Composite `runnerSha256`: `0c252d5791cc203a104f321027e0da465196ca3f11ced9dc674ba9eedcaf02e2`
  (identical for v2.1f and v2.1g; v2.1g changed only two test files and the
  report). `summarize-r2.mjs` SHA-256:
  `a6ed73cdaaecda710379aeffda1db4251ecc5c744e46dac61686b54330596380`.
  Per-file hashes are in `runner-v2-report.md`. Offline results on these
  bytes: 69 of 69 runner tests, 42 passing plus 1 environment skip of 43 evidence
  tests, 6 of 6 kernel canaries with both controls.
- **Framing slips.** The per-run nonce is a reserved token. Any occurrence
  outside its three authorised framing lines (even inside a file body or as data) voids
  the pair. Detection runs on two projections of the reply (prefix-stripped and
  plain, alphanumeric only, case-folded) so that wrapping, hard-wrapping at any
  character, quote/list/table/numbered prefixes (including Unicode spacing, up to
  nine digits) and case changes are caught. Voiding is symmetric: when either
  arm's reply is misframed, both arms score zero for that case.
- **Order.** Both arms of a case are captured and classified before any
  grading; a voided pair never reaches the grader.
- **Seals.** Batch policy, manifest bytes and preregistration bytes are bound
  to the funded child; runner drift after sealing stops the batch before any send.
- **Blind review.** Packets and keys contain only retained cases that carry a
  human-review question (a suite without questions exports no answer text). A
  per-run opaque instance id binds exports to the run. One shared,
  Markdown-aware role scanner is used by the runner and the evidence tools.
  Review states are distinct: not-required, pending, blocked, void-needs-rerun.
- **Promotion.** Staging and review application share one final-run integrity
  validator (saved preregistration and freeze bytes, authorised phase and model
  role, runner identity, void reconciliation, no diagnostic or blocked state).
- **Plan.** `plan-r2.json` (SHA-256
  `bd9611b668354888b29f8b3ece23268ae0cdd552c60dc088b846ac83e85716a4`)
  now carries `caseCount: 12` for each final suite so the authorised size is an
  independent input rather than a runner constant.
- **Layout.** The replicated bundles are installed at `suites-r2/final/<skill>`,
  byte-identical to `suites-r2/final-x3/<skill>` (raw hashes equal
  `suites-r2/final-x3/manifest.json`, SHA-256
  `ec4b5abb5e2a27138f679a94aea496709b99190709d8ba3ec8285ff68c1c8b44`). The
  original single-replicate suites are preserved at `suites-r2/final-single`.
- **Launch.** The launcher runs the real offline batch preflight for every job
  before reading the credential, passes exact digests to the child, minimises the
  child environment, never prints the credential and stops scheduling after a
  failure. A one-request envelope probe returned valid framing from both models
  (haiku 0.045 credits; gpt-6.1-sol 1.06 credits) before launch; those two
  probe requests are outside the final budget.

## Unchanged

Skill trees at commit `821f909`; gate model claude-haiku-5.5; strong model
gpt-6.1-sol run only for skills that pass the gate; three replicates (12 cases per
suite); 25% void threshold; the decision rule and budgets of addendum 2; the
dev-phase models' results remain informational.

## Residual limits to disclose

- The nonce defence covers honest framing slips only. Alphanumeric characters
  inserted inside the nonce, look-alike scripts, and combinations of an inserted
  ordinal with an ordinal-looking genuine nonce-digit continuation are not detected;
  such a reply scores as ordinary text. Replicates, symmetric voiding, the 25% void
  threshold and reporting of void counts bound the effect; they do not remove it.
- Role-word screening of model-written prose is a best-effort heuristic.
- Replies are text-only with the skill supplied inline; progressive disclosure,
  native skill selection, browser, device and engine execution are not tested.
- Concurrent same-user tampering with the evaluation layout is out of scope;
  seals and the freeze make accidental drift visible and refuse to run.
- One model instance per tier and one sample per arm per replicate.

## Audit record

Reports are kept in `audit-r2/` with these SHA-256 values: runner-v21-audit
`3497ba701c86729ff9fda4aab15a8d04696de80db3cb1485aec45212601d89b0`,
v21b `ea290d253e111e0fd2adccef649ea5af04c19c5d1898f6148cf9558b7e7bff1a`, v21c
`8fee26cb06b3255535adc1256755fde8b8f2438913103b4e3fae24cdd7a3eefa`, v21d
`00cbf2f1bcd7404f6c877eacccd6122c42eb4b9b00f7d4f0572a6d551577fb4d`, v21e
`f1a84364598d90289dfed8d990b4fde895f8fb6af835a20d230b41251b734051`, v21f
`e129e3967dc04e9f5a59eedd4a01464e82359c61f0c593fc2101f3e68d37c2f3`. A
separate fuzz run (23,246 benign and documented-reject replies, no false
rejection, worst case 20 ms) is `runner-v21b-fuzz.json`; its active-nonce sweep was not
performed, so the adversarial matrices come from the audits above.
