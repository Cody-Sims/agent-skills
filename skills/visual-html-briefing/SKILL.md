---
name: visual-html-briefing
description: "Generates a scannable, offline-safe single-file HTML briefing for complex plans, research syntheses, codebase audits, or post-delivery summaries. Use when presenting executive overviews, key metrics, architecture diagrams, visual diffs, verification results, or open decisions for 1-2 minute human review; not for tracked Markdown repository docs (documentation-maintenance) or interactive product UI prototypes (ui-prototype-exploration)."
license: MIT
metadata:
  version: "1.0.0"
  author: "Cody-Sims"
  tier: "experimental"
---

# Visual HTML Briefing

Produce a self-contained, 1-2 minute HTML briefing (`overview.html` or a named
report) that makes complex plans, research syntheses, codebase audits, or
post-delivery changelogs scannable in a browser without network access. Do not
modify application code or leave untracked review artifacts in a repository.

## Workflow

1. **Structure for 1-2 minute scannability.** Prioritize visual hierarchy over
   walls of prose. Include only sections supported by real evidence:
   - Executive summary (2-4 sentences) and overall status badge.
   - Key metrics or status cards (counts, risk, readiness, pass/fail).
   - Structured cards or tables for findings, deliverables, or file impacts.
   - Architecture or dependency view using inline SVG or semantic CSS layout.
   - Optional before/after screenshot comparisons (embedded data URIs or
     verified relative local image assets when requested).
   - Verification results listing exact commands and observed status (`pass`,
     `fail`, or `unverified`); never fabricate passing checks.
   - Open decisions block with options, trade-offs, and owner or blocker.
2. **Enforce zero external dependencies.** Emit a single standalone HTML5 file
   with inline CSS using system font stacks, responsive layout grids, and
   `@media print` rules. Strictly forbid remote CDNs, external stylesheets,
   external `<script src="http...">` tags, external web fonts, and tracking
   pixels. Prefer static semantic HTML and native `<details>`/`<summary>` over
   inline JavaScript.
3. **Redact secrets and sensitive data.** Before writing the file, strip all
   credentials, API tokens, cookies, private keys, raw private transcripts,
   sensitive personal/user data, and local machine host paths. Never embed raw
   environment dumps or unredacted debug logs. Mark missing or unverified data
   explicitly instead of filling gaps with speculation.
4. **Maintain output path hygiene.** Write only to the explicit user-requested
   path or a dedicated session artifact directory. Never drop stray untracked
   HTML files into a tracked repository root or stage temporary briefings for
   commit unless explicitly instructed. Verify the rendered file is valid HTML
   and contains zero external network references before finishing.

## Boundaries

- Use `documentation-maintenance` for tracked Markdown repository documentation
  (`README.md`, API docs, ADRs, and changelogs).
- Use `ui-prototype-exploration` for interactive product UI prototypes or
  clickable application mockups.
- Use `requirements-and-spec-writing`, `planning-and-task-breakdown`, or
  `code-review` to author specs, execution plans, or code reviews before
  summarizing their outputs into a briefing.

## Resources

- [Briefing HTML template](assets/briefing-template.html): minimal responsive,
  print-friendly, zero-CDN HTML5 starting layout with CSS variables, metric
  cards, status badges, table, inline SVG slot, comparison grid, and decision
  block.

## Output

Report the final HTML output path, included sections, any redacted or omitted
sensitive fields, omitted external assets, and the verification status of every
check summarized in the briefing.
