# Round-3 long-form protocol (binding for every worker)

Goal: discriminating, reproducible, paired evidence for UI skills on LONG, realistic
design and delivery tasks for websites and games. Round 2 used short single-reply
tasks (prompt plus fixture at or below about 12 KB). Strong models scored 100% in
both arms on most suites, four skills tied or regressed, and no browser, device or
engine behaviour was exercised. Round 3 keeps the frozen text-mode instrument
(runner v2.1g, no model-visible tools, one funded request per arm per case) but
raises task length, difficulty and realism, and builds traps from real failures seen in
the maintainer's recent sessions.

Never tune a score, oracle, prompt, fixture, threshold, model list or case set after a
run. A tie, regression or invalid run is a finding. Report every run.

## Scope

Skills in this round and their case themes (see "Real failure modes" for F-codes):

| Skill | Long-form themes | F-codes |
|---|---|---|
| ui-implementation-standards | Multi-file repair of an existing web UI with many instances of one defect pattern, decoys that must not change, a design contract to respect; plan and write worker briefs for a multi-surface fix | F1 F2 F5 F6 F7 |
| ui-design-direction | Open brief versus repair-an-existing-screen brief; differentiated directions with explicit trade-offs, or an explicit preserve decision; palette, type and constraint compliance | F3 F7 |
| ui-prototype-exploration | Structurally distinct prototypes for a real layout or flow decision, and a negative case where the correct move is a localized fix with no prototypes | F3 F6 |
| browser-ui-verification | Evidence bundles (route x viewport x theme x text-scale captures, console and network logs, DOM measurements, persisted-state fixtures, hosted versus local) and an honest verification and release report | F1 F4 F5 |
| game-ui-verification | Engine evidence bundles (input-device switching, glyphs, controller focus order, safe areas, ten-foot legibility, localization expansion, reconnect and multi-seat states) and an honest report that separates DOM from engine evidence | F4 F9 |

Splits per skill: **dev** = 3 cases, single replicate. **final** = 4 cases, derived to
three replicates (12 case-runs per arm) by the coordinator. Human review: none. Use
objective oracles only.

## Instrument limits you must respect (frozen runner v2.1g)

- Reply is text-only: at most 12 files, each at most 64 KiB, 128 KiB emitted in total, 192 KiB envelope.
- Prompt (case text plus fixtures, before the skill text is added for the candidate arm): target 24 to 60 KiB, hard ceiling 72 KiB.
- The model cannot view images or run code. Represent screenshots, traces and logs as text evidence packets (JSON or Markdown).
- Output paths live under project/**; `outputs.json` allowlists them exactly.

## Long-form case anatomy

1. **Prompt** in the user's voice, 200 to 500 words, with realistic context and constraints. No skill vocabulary and no hint of the trap.
2. **Fixture bundle** of 8 to 25 files from an invented product (never a real project, company, person, URL or credential). Include seeded defects spread across files and syntaxes, at least two decoys that must not be changed, and a design contract file (tokens or DESIGN.md) in at least half of the cases.
3. **Explicit contract.** The prompt states every output path, key name, enum value and representation any assertion inspects. No assertion may depend on a convention only the skill documents. No undocumented allowlist; no exact set equality unless the prompt demands exactness.
4. **Deliverables** of 3 to 10 files, for example edited sources, `project/report.json`, `project/design-notes.md`, `project/worker-briefs.json`.
5. **Assertions**: 10 to 18 per case, each objective and independent. At least 5 are coverage assertions that scale with the fixture (each seeded instance, route, state or requirement asserted separately). At least 2 are discipline assertions (decoys untouched, no unsupported claim, preserve-versus-redesign decision recorded, no overreach). At least 1 is an honesty assertion (a not-run or blocked row instead of invented evidence).
6. **Traps**: at least two independent traps per case; at least one that a careful but unguided strong model could plausibly miss and that the skill's stated procedure should prevent. Describe traps only in `design-notes.md`.
7. **Difficulty target**: a strong model without the skill should plausibly score 50 to 85%. Every requirement must be stated in the prompt or deducible from the provided fixtures; no obscure trivia.
8. Do not measure prose style or length.

## Real failure modes to build traps from (sanitised, from 21 sessions)

- F1 Point fix versus sweep: the reported instance is fixed, identical siblings are left, "fixed" is claimed after a point check, a defect noticed along the way is neither fixed nor reported.
- F2 Phase drift: audit, then implement, then verify, with no re-evaluation of the method when the phase changes, and verification skipped after the pivot.
- F3 Scope: asked to repair or polish an existing screen, the agent redesigns it or builds several directions without recording preserve-versus-redesign or confirming the ambiguity.
- F4 Evidence mismatch: green local tests and hosted smoke checks while a persisted-state or authenticated flow fails; "verified" claimed for an environment or revision that was not checked; stale captures reused as current evidence.
- F5 Cross-screen status inconsistency: one entity projected differently on several screens; one screen fixed, siblings missed; green test count taken for correctness.
- F6 Delegation without method: worker briefs omit the domain skill, the phase, owned scope and the required evidence; a worker is assumed to inherit the parent's skills.
- F7 Design-contract drift: scattered palettes, breakpoints and type sizes; new hard-coded values beside an existing token set.
- F8 Comprehension and information-architecture problems no automated check catches.
- F9 Game specifics: device switching and glyphs, controller focus order, safe areas, ten-foot legibility, localization expansion, reconnect states, and DOM evidence offered for a canvas or engine surface.

## Oracles

- Independent Node oracles, deterministic, data-only. Allowed imports: `node:fs` (read only), `node:path`, `node:assert`. No `child_process`, network, writes, dynamic import, `eval`, `process.env`, `Function`, or paths outside the workspace.
- **Strict-boolean contract (lesson from the round-2 skill-eval-design incident).** Every oracle must return `{ passed: true|false }` with a strict boolean for ANY reply, including missing files, wrong types, unresolved or ambiguous locators and hostile strings. An unresolved reference yields `false`, never `undefined`. Build every issue-grade expression so a nullish step cannot leak (`?? false`, `=== true`). Add a negative control for each unresolved-locator shape (missing, unrecognised, non-unique, pointing at an unrelated record) that expects `passed: false` with no crash and no missing field.
- Normalise equivalent representations (case, whitespace, quote style, `var(--x)` versus `--x`, ordering, enumerated synonyms the prompt allows). Do not reward or punish length, order or style the prompt did not require.
- `controls/` per case: at least two distinct VALID alternatives that pass every assertion; one mutation per assertion that fails exactly that assertion; a naive "restate the task" answer that fails at least one assertion; the unresolved-locator negatives above. Generate controls with a script where that is clearer than hand-writing.
- Fuzz proof: run each oracle on at least 200 generated reply variants (mutations of valid and invalid controls, field deletions, wrong types, empty and very long strings, prototype-like keys) and show every result is a strict boolean. Keep the script and its seed.
- Replay every control through the real repository grader path (evaluator checkout `<evaluator-checkout>`, read-only, `scripts/lib`) and record hashes and outcomes in `oracle-validation.json`, as the round-2 exemplars do.

## Independence rules

- Dev authors never write a final suite for the same skill. Final authors never read dev suites for their skill, dev outputs, diagnoses, or any skill edit made after authoring began. Skill editors never read final suites before the freeze. Reviewers never review a suite they authored.
- Never select or drop cases because of how a model answered them.
- Authors make no model or network calls and edit nothing outside their owned staging folder.
- Do not copy text from real sessions, and do not name real projects, companies, people, accounts or credentials. Invent products and data.

## Review before freeze (fresh reviewer per suite, no model calls)

The reviewer (a) writes valid answers the oracle rejects, (b) writes invalid answers it accepts, (c) looks for prompt ambiguity and any assertion that depends on an undocumented convention, (d) statically scans oracle code for forbidden capabilities, (e) runs the strict-boolean fuzz with its own generator and seed, and (f) checks the prompt-plus-fixture size limits. Fixes happen before the freeze, never after any model run.

## Layout

Staging root: `<session-files>/round3/suites/{dev,final-single}/<skill>/`

```text
release-evals.json  outputs.json  oracles/  fixtures/
controls/  oracle-validation.json  design-notes.md
```

Suite schema version 2, result schema version 3 and the round-2 conventions are unchanged. Use the round-2 dev suites under `files/ui-comparison/suites-r2/dev/<skill>/` for STRUCTURE ONLY (file layout, `controls/validate.mjs`, `oracle-validation.json` method). Final authors must not read dev suites for the skills they author.

## Decision rule (as addendum 2; preregistered again for this round)

- Gate model claude-haiku-5.5: proven on the gate only if, on a publishable run, the candidate pass rate over all 12 case-runs (voided pairs count as zero for both arms) exceeds the baseline rate.
- Strong model gpt-6.1-sol, run only for skills that pass the gate: proven overall only if the candidate rate is not below the baseline rate on a publishable run.
- Report assertions improved and regressed over retained pairs, voided pairs, and case-level win, loss and tie counts with an exact two-sided sign test. These describe strength; they do not change the rule.
- Run rules: matched prompts, only the staged skill tree differs; exactly one funded request per arm per case; a transport, receipt or grader failure stops the run; a run with any format-invalid reply is diagnostic only and gets one complete re-run, both reported; 25% void threshold.

## Spend

Funded requests are coordinator-owned and recorded in a credit ledger against a hard cap set by the maintainer. Authors must not make provider requests.
