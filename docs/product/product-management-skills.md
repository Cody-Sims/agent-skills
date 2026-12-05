# General Product Management Skills: Research and Implementation Plan

Research date: December 4, 2026 Pacific time (December 5 UTC for catalog records).
Scope: general product management, not a particular company or interview.

## Recommendation

Add six small, reusable skills, with one decision-brief entry point and five
specialists. Reuse the catalog's existing technical specification, engineering
planning, web verification, and presentation capabilities. The core PM competency
is choosing and communicating an evidence-backed course of action under
uncertainty, not filling every available framework.

This design combines broad lifecycle coverage seen in public PM catalogs with
explicit evidence, authority, and statistical safeguards. It is an original
implementation; no external skill text, scripts, or templates are imported.
The six skills enter at `experimental` version `1.0.0` with `unverified`
maturity, under the maintainer-approved safety exception. This is not a claim
of independently evaluated output quality or measured model uplift.

## Essential capabilities and concrete deliverables

| Competency | What good work demonstrates | Skill / deliverable |
|---|---|---|
| Problem framing and customer empathy | Distinguishes a requested feature from a customer job, context, pain, and business outcome | `product-discovery`: discovery brief and research plan |
| Requirements gathering | Asks consequential questions, separates needs from solutions, records scope/non-goals and unknowns | `product-management`: business PRD; existing `requirements-and-spec-writing` for an agreed engineering specification |
| Customer research | Uses non-leading questions about recent behavior, appropriate recruitment, consent, and traceable synthesis | `product-discovery`: interview guide, evidence ledger, opportunities, assumption tests |
| Market research and segmentation | Defines buyers/users, direct and indirect alternatives, geography, demand, and market limits | `product-market-research`: competitor/substitute matrix, segment assessment, bounded sizing |
| Strategy and business judgment | Chooses whom to serve, which problem, why now, how value is created/captured, and what not to do | `product-strategy-prioritization`: strategic choices and alternative comparison |
| Prioritization and scoping | Compares like-for-like estimates, admits uncertainty, shows tradeoffs, finds a small valuable slice | `product-strategy-prioritization`: priority rationale and outcome roadmap |
| Product analytics | Defines eligible populations, denominators, event windows, funnels, and mature retention cohorts | `product-metrics-experimentation`: metric dictionary and diagnostic analysis |
| Experimentation and learning | States hypothesis, assignment unit, primary metric, guardrails, sample assumptions, and decision rules | `product-metrics-experimentation`: experiment plan/result with validity checks |
| Go-to-market and growth | Connects positioning and audience access to activation, retention, support, and sustainable economics | `product-launch-planning`: positioning, channel hypotheses, adoption and launch plan |
| Cross-functional leadership | Surfaces design/engineering/commercial constraints, decision ownership, dissent, dependencies, and sign-offs | Strategy decision log, PRD open decisions, launch readiness owners |
| Stakeholder communication | Leads with recommendation, evidence, alternatives, risks, and a specific decision ask | `product-management`: concise decision memo, PRD, or requested slide outline |
| Responsible product judgment | Considers privacy, accessibility, abuse, vulnerable audiences, reversibility, and truthful claims | Embedded in every workflow, not an optional final checklist |

These are synthesized output contracts, not a claim that one source mandates
every field. [Atlassian's discovery handbook][1] connects outcomes, insights,
prioritization, roadmaps, and collaboration. [GitLab's PM handbook][2] provides
an independent operational view of customer understanding and collaboration.
[SVPG's strategy overview][3] supports focus and choices rather than a list of
features. [Product Talk's interviewing guidance][4] anchors discovery in actual
customer stories.

For market sizing, [CRV][17] grounds bottom-up demand in customers and price and
obtainable demand in real acquisition capacity rather than arbitrary market-share
percentages. Its investor horizon is an example, not a universal rule.
[Intercom's RICE explanation][18] defines reach over a period, evidence-based
confidence, and effort across delivery disciplines; its confidence bands are
judgment scales, not statistical probabilities. [Stripe's unit-economics
guidance][19] distinguishes transaction volume, revenue, and contribution after
variable costs; [Shopify's reported results][20] independently illustrate why
GMV, revenue, and profit must not be conflated. These sources do not establish
universal accounting treatment or a single correct contribution-margin model.

## Why these boundaries

1. **Discovery is not market research.** Customer interviews explain needs and
   behavior; a competitor/market assessment evaluates external alternatives and
   opportunity. A small interview sample does not establish market prevalence.
2. **Strategy and prioritization belong together here.** Both choose among bets
   using the same outcomes, evidence, constraints, and tradeoffs. Separate
   framework-per-skill entries would add routing overhead without a distinct
   output contract. [Atlassian's prioritization guidance][5] and [SVPG][3]
   support evidence and deliberate choices.
3. **A business PRD is not an engineering specification.** The new coordinator
   owns customer problem, outcomes, business scope, and acceptance criteria.
   The existing specification skill retains technical contracts, detailed
   constraints, and requester agreement. [Atlassian's PRD guidance][6] treats
   requirements as collaborative and contextual rather than a substitute for
   delivery judgment.
4. **Metrics and experiments share validity prerequisites.** A clear metric
   contract and trustworthy exposure data must precede causal conclusions.
   [Amplitude's goals guidance][7] and [Microsoft's sample-ratio analysis][8]
   support explicit goals and experiment integrity.
5. **Launch planning is not deployment execution.** A PM plan covers audience,
   value, enablement, readiness, rollout decisions, and learning. Technical
   deployment, customer messaging, spending, and pricing changes require
   separate authorization. [GitLab's launch process][9] and [Atlassian's launch
   guidance][10] support proportional coordination and market readiness.
6. **The coordinator is not mandatory ceremony.** An isolated cohort question
   goes directly to metrics; an interview guide directly to discovery.
   End-to-end briefs select only decision-changing analyses, not six automatic
   agent runs or every framework in a catalog.

## Public skill repositories inspected

The research inspected README/license files and representative skill bodies,
not every file or executable in these repositories. These are reference
comparisons, not security reviews or install recommendations.

| Repository / immutable snapshot | Representative coverage inspected | License observed |
|---|---|---|
| [phuryn/pm-skills][11], `9af7bfd0bc47fdad43c2eaa7a43cd13918e7aaef` | Interview scripts, prioritization frameworks, PRDs, GTM strategy | [MIT][12] |
| [alirezarezvani/claude-skills][13], `40b19f35dbeb989f87fae219f700cbc7af635a61` | Product discovery, experiment design, competitive teardown, roadmap communication | [Root MIT][14]; other subtrees can differ |
| [deanpeters/Product-Manager-Skills][15], `476ae12917b8e77609eb956bcc2203a4e4ec857d` | Research synthesis, prioritization advisor, PRD development, launch planning | [CC BY-NC-SA 4.0][16], reference-only here |

The first catalog demonstrates wide lifecycle coverage through many focused
frameworks and chained workflows. The second offers operationally specific
product-team specialties. The third illustrates coaching and multi-stage PM
workflows. Breadth alone does not establish accuracy, model effectiveness, or
fitness for this catalog.

MIT reuse requires preserving applicable notices when actual material is reused.
The third repository's noncommercial/share-alike conditions are not assumed
compatible with redistributing derivatives under this catalog's MIT license.
No text or code is copied or adapted from any of them; the workflow wording
and templates here are first-party. License observations are not legal advice.
Installing a future external candidate would still require the existing
`external-skill-review` workflow and immutable provenance.

## Implementation plan and acceptance

The scope and normal local installation workflow were confirmed with the
maintainer before implementation. Remote publication was not authorized.

| Order | Owned artifacts | Acceptance condition / check |
|---|---|---|
| 1. Research and scope | This report; source assessment | Primary guidance and three public catalogs inform explicit boundaries; no company-specific assumptions |
| 2. Author workflows | Six `skills/product-*/SKILL.md` trees | Portable frontmatter; defined inputs, numbered workflow, stop/output contract; no installed runtime edits |
| 3. Add practical resources | Discovery worksheet, business PRD template, measurement checks | Each resource linked directly from its skill; only conditional detail; no third-party executable |
| 4. Cover behavior and routing | Six per-skill behavior/routing suites and global routing cases | Three behavior cases and at least three positive/two near-miss routing prompts per new skill; `npm run eval:validate` |
| 5. Integrate catalog | README, changelog, discovery/lifecycle/maturity records, contribution manifests, generated registry, existing pack-suite registry bindings | `npm run registry`, `npm run registry:check`, explicit contribution validation; unchanged pack members/behavior retain their existing versions |
| 6. Validate and persist | Local commit containing only this work | `npm run validate`, `npm test`, `npm run validate:portable`, `gh skill publish --dry-run`; inspect owned/staged diff |
| 7. Install and check | Generated copies/receipts through supported installer | Preview default targets, run `npm run install:agents`, then `npm run check:agents`; preserve unowned files and fail on conflicts |

Implementation remains local and serial. The external research was a bounded
read-only parallel task; it does not own repository writes. Shared registry,
documentation, validation, commit, and installer operations have one owner.
The existing unpublished commit is preserved, not amended or published.
First-party lifecycle origin records pin the verified design-base commit;
installation receipts identify the actual resulting source commit and hashes.

## Safety controls and evaluation limits

- Research plans, illustrative examples, assumptions, and actual findings use
  distinct labels. No fabricated interviews, quotes, evidence, customer counts,
  market facts, sources, baselines, or approvals.
- Scoring uses comparable units and periods, explicit confidence, and sensitivity
  analysis; missing estimates stay unknown. Mandatory safety/legal obligations
  are not optional growth bets.
- Metrics define population, denominator, window, and unit. Experiments check
  assignment/exposure integrity, power assumptions, guardrails, peeking, and
  uncertainty; nonsignificance is not equivalence or proof of no harm.
- Plans do not authorize participant contact, recording, private-data access,
  product changes, deployments, ad spend, price changes, or customer messages.
- Assessment assistance follows applicable disclosure/confidentiality rules and
  does not fabricate the requester's experience.

The maintainer explicitly approved the experimental safety exception, local
commit, and installation. Contribution manifests document the risk-reduction
basis rather than inventing comparison results. Behavioral and routing suites
are specified and structurally validated; that alone does not demonstrate
model adherence, measured uplift, or cross-runtime activation reliability.
Independent behavior review and measured baseline/candidate runs remain future
promotion gates. No synthetic adapter result is presented as model evidence.

The catalog-health report flags an inherited aggregate listing-budget issue:
name/description characters were 10,786 for 30 skills at the verified base and
are 12,769 for 36 skills after this addition. Both exceed that diagnostic's
8,000-character Codex listing reference. No new description pair crosses its
lexical-collision threshold, and the new bodies are 71-100 lines each, but these
static observations do not prove live routing or host discovery. Existing
unrelated health warnings are not changed by this work.

## Implemented inventory and verification

| Canonical skill path | SKILL.md lines | Bundled resource |
|---|---:|---|
| `skills/product-discovery/` | 75 | Research/interview worksheet |
| `skills/product-market-research/` | 71 | None; workflow contains the output contract |
| `skills/product-strategy-prioritization/` | 74 | None; workflow contains the output contract |
| `skills/product-metrics-experimentation/` | 77 | Measurement and statistical-design checks |
| `skills/product-launch-planning/` | 71 | None; workflow contains the output contract |
| `skills/product-management/` | 100 | Business PRD and decision-brief template |

Final routing descriptions are recorded verbatim in each canonical skill and
the generated `registry/skills.json`; the README table summarizes them.
The maintained fixtures contain synthetic inputs only and preserve input
records while checking a requested output artifact. The routing fixture adapter
was extended for the six new global cases; its results are deterministic
harness checks, not model-routing measurements.

Fresh integrated checks: `npm run validate`, `npm run validate:portable`,
`npm run registry:check`, explicit contribution validation for all six skills,
and `gh skill publish --dry-run` passed. `npm test` reported 820 passing,
zero failing, and one skipped test. The dry run reported existing repository
settings warnings for secret scanning, push protection, and tag protection;
no settings were changed and nothing was published. Installed-file identity
and receipt checks are performed after the local source commit, not inferred
from these structural results.

## Practical use

Start with `product-management` for a complete recommendation or business PRD;
use a specialist directly for a narrow question. Example request:

> Use product-management to help me evaluate this product opportunity. First
> clarify the decision, users, business outcome, and constraints. Use only the
> specialist analyses needed. Compare alternatives, recommend a small scope,
> define success and guardrails, and produce a concise decision brief. Label
> facts, assumptions, missing evidence, and decisions needing approval. Explain
> unfamiliar PM terms.

For a short exercise, prioritize framing, decision-changing evidence, options,
and a coherent recommendation; reserve time for critique. Launch planning is
conditional on the question. Do not treat polished writing as validation.

## Sources

All web sources were accessed during the research on December 4, 2026 Pacific
time. Repository links are pinned; web handbook pages can change. Coverage
supports these design choices, not a universal best framework or a guarantee
of interview performance.

[1]: https://www.atlassian.com/software/jira/product-discovery/resources/handbook/introduction
[2]: https://handbook.gitlab.com/handbook/product/product-management/
[3]: https://www.svpg.com/product-strategy-overview/
[4]: https://www.producttalk.org/glossary-discovery-story-based-interviews/
[5]: https://www.atlassian.com/software/jira/product-discovery/resources/handbook/prioritization
[6]: https://www.atlassian.com/agile/product-management/requirements
[7]: https://amplitude.com/docs/feature-experiment/workflow/define-goals
[8]: https://www.microsoft.com/en-us/research/articles/diagnosing-sample-ratio-mismatch-in-a-b-testing/
[9]: https://handbook.gitlab.com/handbook/product/product-processes/product-launch/
[10]: https://www.atlassian.com/agile/product-management/product-launch
[11]: https://github.com/phuryn/pm-skills/tree/9af7bfd0bc47fdad43c2eaa7a43cd13918e7aaef
[12]: https://github.com/phuryn/pm-skills/blob/9af7bfd0bc47fdad43c2eaa7a43cd13918e7aaef/LICENSE
[13]: https://github.com/alirezarezvani/claude-skills/tree/40b19f35dbeb989f87fae219f700cbc7af635a61
[14]: https://github.com/alirezarezvani/claude-skills/blob/40b19f35dbeb989f87fae219f700cbc7af635a61/LICENSE
[15]: https://github.com/deanpeters/Product-Manager-Skills/tree/476ae12917b8e77609eb956bcc2203a4e4ec857d
[16]: https://github.com/deanpeters/Product-Manager-Skills/blob/476ae12917b8e77609eb956bcc2203a4e4ec857d/LICENSE
[17]: https://www.crv.com/content/how-investors-evaluate-market-size
[18]: https://www.intercom.com/blog/rice-simple-prioritization-for-product-managers
[19]: https://stripe.com/ie/resources/more/marketplace-profitability-in-italy
[20]: https://www.shopify.com/investors/press-releases/shopify-delivers-big-30-growth-across-gmv-revenue-gross-profit:11
