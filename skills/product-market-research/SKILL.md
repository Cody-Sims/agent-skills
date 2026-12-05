---
name: product-market-research
description: "Researches markets, competitors, customer segments, and market size with traceable evidence and uncertainty ranges. Use when assessing demand, alternatives, TAM/SAM/SOM, or competitive positioning; not for customer interviews, generic fact lookup, or delivery planning."
license: MIT
metadata:
  version: "1.0.0"
  author: "Cody-Sims"
  tier: experimental
---

# Product Market Research

Produce a decision-useful market view, not a feature checklist or an unsupported
large market number.

## Inputs and boundaries

Use the product hypothesis, customer/buyer, geography, business model, planning
horizon, and decision. If unavailable, state narrow working assumptions. Use
`web-research-and-verification` for external source verification. Without browsing
or supplied sources, provide a research plan and labeled hypotheses, not current
competitor or market facts. No scraping behind access controls or paid purchases.

## Workflow

1. Define the market around a customer job and purchasing context. Identify user,
   buyer, payer, segment, geography, time period, and unit of demand. State the
   specific strategic question and a bounded source/time budget.
2. Map direct competitors, indirect substitutes, internal workarounds, and doing
   nothing. Choose meaningful comparison criteria from customer needs, switching
   costs, distribution, pricing, trust, and differentiation; feature counts alone
   are not competitive advantage.
3. Gather primary evidence from official product/pricing pages, public filings,
   statistics, documentation, and dated announcements. Add independent evidence
   for material claims; vendor claims and review anecdotes are not neutral
   measurements. Record exact URLs, publication/access dates, geography, segment,
   method, and limits. Do not invent citations, revenue, share, or user counts.
4. Compare alternatives in a source-linked matrix. Mark unavailable facts unknown.
   Keep free, paid, regional, and time-dependent offerings distinct. Treat user
   reviews as biased signals for investigation, not representative prevalence.
5. Size demand only when relevant to the decision. Define TAM (total addressable
   demand), SAM (the serviceable subset), and SOM (realistically obtainable demand
   over a stated horizon). Prefer a bottom-up model: eligible buyers or users
   times annual spend, with sources and explicit assumptions for every input.
   For marketplaces, distinguish transaction volume from platform revenue;
   never multiply both payer accounts and their users into the same revenue.
6. Show low/base/high scenarios, units, currency, year, exclusions, overlap, and
   sensitivity to uncertain inputs. Cross-check top-down estimates without
   pretending incompatible definitions corroborate each other. SOM must follow
   capacity, acquisition, conversion, retention, and competition constraints,
   not an arbitrary percentage of TAM. State when sizing is not defensible.
7. Identify a candidate underserved segment, differentiation hypothesis, adoption
   barriers, economic constraints, and contrary evidence. Distinguish evidence
   of a problem from willingness to pay and an accessible distribution channel.
8. Recommend the next decision and cheapest missing research. Hand strategy
   choices to `product-strategy-prioritization` and participant research to
   `product-discovery`. Research alone does not approve investment.

## Output and check

Return an executive conclusion, scope, source ledger, competitor/substitute
matrix, segment opportunities, sizing model if justified, uncertainty and
contradictory evidence, and recommendation. Separate fact, inference, and
assumption. Recalculate arithmetic, verify units and subset relationships, and
ensure each material external claim has evidence or an explicit unknown.

## Practice references

Original workflow informed by [CRV's market-sizing guidance](https://www.crv.com/content/how-investors-evaluate-market-size)
and [Atlassian's launch/market guidance](https://www.atlassian.com/agile/product-management/product-launch).
Research methods do not validate the inputs of a particular market model.
