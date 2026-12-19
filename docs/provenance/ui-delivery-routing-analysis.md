# UI delivery: routing and delegation analysis

Descriptive record of how the UI skills were routed and used in one
maintainer's recent real sessions, and what changed because of it. The source
sessions are private. This page keeps aggregated counts only: no session
identifiers, project names, or quotations. The detailed reports, which cite a
session and a turn or timestamp plus a short quotation for every claim, are
retained outside this repository.

This is observational evidence from one user over 21 days. It supports where to
look and what to measure. It does not establish a rate, a cause, or an uplift.

## Method

- Three independent read-only reviews covered 27 session records: the
  design-and-mobile project sessions, the personal-app project sessions, and the
  sessions about the skills themselves, plus a catalogue of every UI-family skill
  load in the 21-day window.
- Questions per session: missed triggers, misroutes between UI skills,
  propagation to subagents, redundant parallel loads, premature "fixed"
  claims, rework loops, quality of verification evidence, and positive examples.
- `browser-ui-verification` and `ui-prototype-exploration` existed in earlier
  versions throughout the window. The other seven UI skills existed only for the
  final day, so earlier sessions are counterfactual: a finding says which skill
  would have matched, not that it failed.
- Delegation counts were re-derived with a direct query on the session store
  rather than taken from the reports.

## Findings

| # | Finding | Evidence | Confidence and limits |
|---|---|---|---|
| 1 | Delegated worker briefs almost never name a domain skill. | 17 sessions delegated work: 585 `task` calls, 6 prompts (1.0%) naming any of the eight UI skills, none naming `verification-before-completion`. In one mobile redesign no brief of 41 named one, and 26 of them were written after the skills were installed. | High for the count. Subagents run in isolated contexts; whether a worker loaded a skill on its own is not attributable from the traces. A skill name in a brief is not a load receipt. |
| 2 | Routing is not re-evaluated when work changes phase. | In one design-to-implementation session every skill load happened in the first two minutes; none followed over about eleven hours of implementation (roughly 500 shell calls and 30 delegated tasks). | One strong example, several weaker ones. The user had asked for the skills once. |
| 3 | A localized repair can be routed to exploration. | One session built four directions before the user's intent to repair the existing screen was confirmed. Another localized layout edit was likely routed to prototype exploration. | Two sessions. The prototype description may be correct; the missing step is recording preserve versus redesign. |
| 4 | "Fixed" or "live" is claimed without replaying the failing action on the served build. | A sign-in failed about a minute after a verified-deployment claim. Local tests and public hosted checks were green while an authenticated, persisted-state flow stayed untested. A mobile sign-in report loaded no browser skill. | Mechanism is consistent across sessions. |
| 5 | Users reported the same defect again after browser verification in 3 of 12 earlier session records (2 of 9 after merging duplicate streams). | Same concrete problem reported after the browser phase started; similar symptoms on other surfaces were not counted. | A lower-bound recurrence count, not a premature-completion rate. |
| 6 | Parallel skill loads occur in bursts of four or five within about two seconds after parallel task launches. | Timestamps of skill calls following task fan-out. | No per-context token or latency attribution, so no cost claim. Isolated workers may legitimately load their own copy. |
| 7 | Verification evidence was often substantive. | Screenshots were opened in the traces (the latest design session recorded 178 successful image views); desktop and mobile coverage was common. | The recurring gap is breadth of state (persisted, authenticated, sibling surfaces) and hand-off, not an absence of visual checks. |

## Responses

| Response | Where | Status |
|---|---|---|
| Phase re-routing, preserve-versus-redesign first, worker brief contents, replay before claiming fixed, load once per context | The maintainer's personal agent instructions (outside this repository) | Applied. Not measured. |
| The same guidance written for any project: [phases and worker briefs](../workflow-packs.md#phases-and-worker-briefs) | `docs/workflow-packs.md` | Documentation only. No skill tree changed. |
| Skill description or body edits (for example browser verification wording for phone sign-in, prototype exploration versus localized repair) | `skills/*/SKILL.md` | Not made from this analysis alone. Any edit changes the skill tree hash and needs new paired evidence. |

## Not established

- Whether subagents load skills autonomously.
- Whether parallel loads waste credits or time.
- Whether the new guidance reduces recurrence or false completion claims.
- Whether any description needs to change. The [held-out routing
  baseline](ui-delivery-routing-baseline.md) found recall 0.94 and precision
  0.84 on one model, with most misses being defensible alternatives, so no
  description was edited; a result on more models or a fresh held-out set
  would be needed before one is.
