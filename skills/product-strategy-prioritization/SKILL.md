---
name: product-strategy-prioritization
description: "Sets product direction and ranks opportunities using outcomes, strategic choices, explicit tradeoffs, and capacity-aware roadmaps. Use when choosing what to build next, evaluating RICE or ICE, or creating product strategy and outcome roadmaps; not for implementation task breakdown, research collection, or experiment analysis."
license: MIT
metadata:
  version: "1.0.0"
  author: "Cody-Sims"
  tier: experimental
---

# Product Strategy Prioritization

Choose a direction and make tradeoffs explicit. A ranking formula supports
judgment; it does not supply missing customer evidence or authorize commitments.

## Inputs

Use the objective, business model, target users, research, candidate opportunities,
constraints, and capacity/horizon. When inputs are weak, produce a provisional
decision with explicit uncertainty instead of manufacturing scores or agreement.

## Workflow

1. Diagnose the current situation and constraint using evidence. Distinguish
   vision (desired future), strategy (choices and advantage), outcome (change in
   user/business behavior), and initiative (a possible intervention).
2. State the strategic choice: target segment/problem, why now, distinctive value,
   how it supports the business, and what will not be pursued. Surface tensions
   such as growth versus trust or short-term revenue versus retention.
3. Define an outcome with baseline, target or target-setting plan, population,
   horizon, and countermetrics. If using OKRs, make key results measurable
   outcomes rather than shipping tasks. Do not invent a baseline or a committed
   target when decision owners have not supplied one.
4. Compare at least two plausible approaches plus maintain/status quo when
   meaningful. Include desirability, feasibility, viability, distribution,
   economics, accessibility, privacy, safety, and reversibility. Put mandatory
   legal/safety obligations outside an optional growth-score competition.
   Identify payer, pricing/value hypothesis, variable delivery/support costs,
   and contribution margin; distinguish measured economics from projections.
5. Use the lightest defensible prioritization approach. For RICE, define reach
   over one common period, impact on one named outcome with an anchored scale,
   confidence as a fraction justified by evidence, and effort in comparable
   person-time; calculate reach * impact * confidence / effort. For ICE, state
   scales and formula explicitly because variants differ. Never mix incomparable
   periods, outcomes, or team-size assumptions into a supposedly precise rank.
6. Show inputs with sources, ranges, and confidence. If estimates are missing,
   leave them unknown and recommend research or use a qualitative comparison;
   illustrative scores must be labeled hypothetical. Test sensitivity to key
   assumptions and explain any judgment-based override of the numerical order.
7. Sequence a small outcome roadmap: now/next/later, user outcome, hypothesis,
   smallest viable learning slice, dependencies, capacity assumptions, owner,
   success/stop signal, and review point. Distinguish discovery bets from delivery
   commitments. Do not assign dates or promise team capacity without evidence.
8. Record the decision, rejected options and why, stakeholder disagreements,
   accountable decision owner, unresolved questions, and revisit triggers. Hand
   an agreed direction to `product-management` for a business PRD or
   `planning-and-task-breakdown` only after a specification is approved.
   Seek engineering/design/commercial input on constraints; distinguish a
   consultation, recommendation, and actual approval in the decision log.

## Output and check

Return a strategy brief, options/tradeoff table, transparent priority rationale
(and calculations if used), outcome roadmap, and decision log. Explain acronyms
on first use. Check consistent scoring units, constraint coverage, sensitivity,
and traceability from each prioritized initiative to the chosen outcome.
Stop at a proposed decision unless approval is actually supplied.

## Practice references

Original workflow informed by [SVPG's product strategy overview](https://www.svpg.com/product-strategy-overview/),
[Atlassian's prioritization guidance](https://www.atlassian.com/software/jira/product-discovery/resources/handbook/prioritization),
and [Intercom's RICE explanation](https://www.intercom.com/blog/rice-simple-prioritization-for-product-managers).
Frameworks support judgment; their scores are not empirical certainty.
