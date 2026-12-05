---
name: product-discovery
description: "Investigates customer needs through interviews, jobs-to-be-done, feedback synthesis, and assumption tests. Use when planning customer research or deciding which user problem is worth solving; not for market sizing, competitor research, PRDs, or statistical A/B analysis."
license: MIT
metadata:
  version: "1.0.0"
  author: "Cody-Sims"
  tier: experimental
---

# Product Discovery

Find an important customer problem before committing to a solution. Research
plans and hypotheses are not findings.

## Inputs and boundaries

Use the product context, desired outcome, target population, existing feedback,
and research constraints. Ask only for a missing decision that changes the study.
Without access to participants or evidence, deliver a research plan, not invented
validation. Do not recruit, contact, record, or compensate people without approval.

## Workflow

1. Frame the decision: which customer, situation, unmet need, and business outcome
   are uncertain? Separate a requested feature from the problem it might solve.
   Record known facts, assumptions, and the decision deadline.
2. Audit existing support tickets, behavioral data, previous studies, and feedback
   using consented, minimized inputs. Distinguish paying customers, noncustomers,
   churned users, buyers, and users; do not generalize one group to all others.
3. Choose a method that answers the uncertainty: interviews for motivations and
   recent behavior, observation/usability tasks for task failure, surveys for
   patterns in a defined sampling frame, or analytics for observed frequency.
   Explain selection bias and what the method cannot establish.
4. Create a recruitment matrix and interview guide. Sample relevant behaviors and
   contexts, including disconfirming cases. Define a practical time/sample budget
   without claiming that a fixed number establishes saturation or prevalence.
   Start with consent, then ask about a recent specific occasion, trigger, steps,
   workaround, impact, and alternatives. Avoid leading feature pitches,
   hypothetical willingness-to-pay, or "would you use this?" as demand proof.
5. Synthesize only supplied or actually collected evidence. Link each observation
   to an anonymized source ID and context. Separate verbatim quotes, paraphrases,
   observations, and interpretations. Never invent interviews, quotes, personas,
   respondent counts, or consensus. Illustrative personas must be labeled
   hypothetical, not research-backed.
6. Describe jobs-to-be-done as situation, motivation, and desired progress. Group
   pains and opportunities; show severity, frequency evidence, current workaround,
   affected segment, contradictory evidence, and confidence. Qualitative counts
   describe the sample, not the population.
7. Map the riskiest assumptions across value, usability, feasibility, and business
   viability. Include privacy, accessibility, abuse, and vulnerable-user risks.
   Choose the cheapest ethical test that could disconfirm each consequential
   assumption; define observable pass/fail/inconclusive criteria before testing.
8. Recommend continue discovery, narrow the segment, test an opportunity, pivot,
   or stop. Explain what evidence would change the recommendation. Pass market
   questions to `product-market-research` and quantitative experiment design to
   `product-metrics-experimentation`; do not launch either automatically.

## Output and check

Return a concise discovery brief: decision and segment; evidence ledger;
research plan or actual findings (explicitly distinguished); interview guide
when requested; prioritized opportunities; assumption-test table with owners,
criteria, and next decision. Name missing evidence rather than filling it in.
Check that every finding is traceable, dissent is retained, no personal data is
unnecessarily exposed, and the recommendation follows the evidence.

Read [the research worksheet](assets/research-worksheet.md) when a reusable
interview guide or synthesis table is requested.

## Practice references

Original workflow informed by [Product Talk's story-based interviewing](https://www.producttalk.org/glossary-discovery-story-based-interviews/)
and [GitLab's PM handbook](https://handbook.gitlab.com/handbook/product/product-management/).
These sources inform practice, not evidence about the user's customers.
