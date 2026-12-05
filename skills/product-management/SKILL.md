---
name: product-management
description: "Coordinates end-to-end product decisions and writes product briefs and business PRDs from evidence, priorities, and success criteria. Use when a product initiative or product case needs a complete recommendation, stakeholder narrative, or product requirements document; not for isolated PM analyses, technical specifications, or implementation execution."
license: MIT
metadata:
  version: "1.0.0"
  author: "Cody-Sims"
  tier: experimental
---

# Product Management

Turn a product question into a defensible decision and business product
requirements document (PRD), using only the analysis needed for that decision.
Teach terms briefly when the requester is new to product management.

## Inputs and authority

Use the prompt, audience, decision, product/business context, evidence, constraints,
required format, and time budget. Ask only about consequential missing scope;
otherwise state assumptions and proceed with an explicitly unapproved draft.
Do not treat an interview exercise, hypothetical budget, or draft as permission
to contact customers, spend money, change a product, or claim stakeholder approval.
Honor any assessment rules on AI assistance and confidential material; never
misrepresent generated work, fabricated research, or personal experience.

## Workflow

1. Define the real decision and deliverable. Restate objective, target users,
   business outcome, audience, scope/non-goals, constraints, and deadline.
   Separate the customer's problem from the requested feature. If the task is
   narrow, route directly to the relevant specialist rather than running a full
   product lifecycle.
2. Inventory evidence and create a compact ledger: claim, source/date, fact versus
   inference versus assumption, confidence, and what would disprove it. Use
   `web-research-and-verification` for current claims. Never invent interviews,
   quotes, usage data, competitor facts, market size, or approval. Label synthetic
   examples and estimates so they cannot be mistaken for observed findings.
3. Select only missing analyses. Use the routing table below as handoffs, not an
   automatic multi-agent launch or requirement to finish every framework.
   Keep one coherent thread local unless independent work warrants delegation.
4. Compare plausible alternatives, including no-build/status quo when meaningful.
   Explain customer value, strategic fit, effort/feasibility, business economics,
   adoption, risks, and uncertainty. Make one recommendation and explain why
   alternatives lose and what evidence would reverse it.
5. If a business PRD is requested, read [the product brief and PRD template](assets/product-brief.md).
   Cover problem/evidence, segment and use cases, goal/metrics, scope/non-goals,
   prioritized requirements, edge/failure states, dependencies, risks, rollout,
   open decisions, and acceptance criteria. Separate must-have learning/value
   from later scope. Connect each requirement to a need and observable criterion;
   do not invent technical feasibility or mandate architecture without evidence.
6. Address data minimization, consent, accessibility, abuse, vulnerable audiences,
   and failure behavior where applicable. Name owner decisions for safety,
   privacy, policy, budget, and launch approval; never silently decide them.
   Use `requirements-and-spec-writing` for an implementation-ready specification,
   technical contracts, and requester agreement. An unapproved business PRD is
   not an approved engineering specification.
7. Package a decision-first narrative: recommendation; who/problem/why now;
   evidence and alternatives; proposed solution and smallest scope; success
   and guardrails; rollout/learning; risks and explicit ask. Adapt to the
   requested memo, PRD, or slide outline; do not create extra files by default.
   Keep appendix detail separate from the main argument.
8. Review as a skeptical stakeholder: weakest assumption, missing counterexample,
   economic viability, feasibility dependency, possible harm, and why not do
   nothing. Make uncertainty visible. Stop at the requested decision artifact;
   implementation needs separate authorization and an approved specification.

## Routing

| Need | Skill |
|---|---|
| Customer problem, interviews, feedback, risky assumptions | `product-discovery` |
| Market size, competitors, substitutes, segments | `product-market-research` |
| Strategy, options, ranking, outcome roadmap | `product-strategy-prioritization` |
| Metric tree, funnel/cohorts, experiment design/results | `product-metrics-experimentation` |
| Positioning, adoption, launch readiness and learning | `product-launch-planning` |
| Agreed technical requirements and contracts | `requirements-and-spec-writing` |
| Tasks after an approved specification | `planning-and-task-breakdown` |

## Timeboxed work

Allocate the supplied budget before researching: framing, evidence, alternatives,
recommendation, and final critique. Prioritize decision-changing unknowns and
deliverable clarity; do not exhaust the budget collecting sources. With no
research access, produce an assumption-led draft and a verification plan, never
pretend the analysis was validated. Follow assessment disclosure requirements.

## Output and check

Return the decision artifact, assumptions/source ledger, open decisions and
owners, and next learning step. Verify recommendation-to-evidence traceability,
requirement-to-acceptance coverage, realistic scope, metric definitions, tradeoffs,
and proposal/approval status. No self-awarded readiness or measured-uplift claim.

## Practice references

Original workflow informed by [Atlassian's PRD guidance](https://www.atlassian.com/agile/product-management/requirements),
[GitLab's PM handbook](https://handbook.gitlab.com/handbook/product/product-management/),
and [Atlassian's discovery handbook](https://www.atlassian.com/software/jira/product-discovery/resources/handbook/introduction).
Choose methods for the decision rather than mechanically completing templates.
