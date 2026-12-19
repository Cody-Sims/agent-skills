---
name: requirements-and-spec-writing
description: "Turns unclear requests into agreed, testable specifications before implementation. Use when a request is vague or large, scope/acceptance criteria are unclear, or a spec, requirements, or design is requested; not for decomposing an approved spec or a small well-defined edit."
license: MIT
metadata:
  version: "1.1.3"
  author: "Cody-Sims"
  tier: "core"
---

# Requirements and Spec Writing

## Contract

Inputs: the original request/context and any existing-system constraints.
Output: a requester-agreed specification, or an explicitly unapproved draft with
open decisions. This skill does not authorize implementation or task execution.
Distinguish a specification-only request from an already authorized delivery
request. A skill boundary ends this phase, not the enclosing task.

## Workflow

1. Restate the intended outcome and boundaries. Confirm the restatement from
   supplied agreement or with the requester before proceeding; do not ask them
   to repeat decisions already confirmed. If interaction is unavailable, label
   any draft unapproved and do not treat assumptions as consent.
2. Read applicable instructions and relevant existing code/documents to identify
   constraints. Begin with named interfaces, use cases, and known paths; widen
   scoped searches only for a specific unanswered question. No full architecture
   audit or automatic worker launch is needed to clarify a bounded request.
3. When drafting, read [the spec template](assets/spec-template.md) and use its
   section order. Cover objective, users/use cases, functional/non-functional
   requirements, non-goals, existing constraints, interfaces/data contracts,
   security/privacy, error/edge cases, acceptance criteria, open questions,
   alternatives, and rollout/rollback. Return inline unless a file is requested
   or repository conventions require one; do not create extra planning artifacts.
4. Label facts with sources, minor assumptions explicitly, and consequential
   unknowns as open decisions with owners. Ask one focused consequential question
   at a time only when context cannot answer it; batch trivial confirmations.
   Move scope expansion into non-goals or follow-up instead of silently adding it.
5. Make every requirement testable and pair it with observable acceptance
   criteria. Record rejected alternatives and reasons. Address security,
   privacy, trust boundaries, invalid/empty inputs, limits, and failure behavior,
   or explicitly identify the missing decision. Never invent requester-owned
   policy, authorization, data-retention, or rollout choices.
6. Review the specification text for section completeness,
   requirement-to-criterion coverage, constraints, non-goals, assumptions, and
   open questions. Read back a saved draft rather than calling an execution
   tool to check it. Draft-only and spec-only requests do not authorize builds,
   tests, or delivery gates. Run only authorized, repository-required
   specification checks; leave unapproved checks unrun.
7. Present for agreement only where agreement is missing. Reuse actual approval
   of the unchanged specification; do not add a second approval gate or ask for
   a generic continue. Resolve consequential open questions or obtain explicit
   agreement to carry them forward before implementation. Keep an unapproved
   draft separate from an agreed specification; lack of a reply is not approval.

## Stop and output

For a specification-only request, stop at the specification handoff. For an
implementation request with agreed requirements and existing execution
authorization, hand control back to the execution coordinator to proceed with
planning and implementation in the same task. Do not report the approved spec
as delivery. An audit-only worker must not acquire write permissions by handoff.
If context, interaction, or required approval is missing, return a draft and
name the exact unresolved decision rather than treating all later work as blocked.
Report the specification, agreement status, brief assumptions with sources where
available, and open decisions/owners needed before implementation. Claim ready
only when required checks and requester agreement are evidenced.
