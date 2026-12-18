# Source Lineage Audit

Use the audit for reviewed, structured observations, not for unreviewed web
pages or free-form notes. Split claims when their evidence differs: a second
calculation can check an arithmetic result on shared inputs but cannot verify
how those inputs were collected. Follow methods and citations to the original
record. Shared datasets, syndicated reports, and generated pages may have the
same origin despite separate publishers; a separate eligible observation or
test can count even when the publisher is the same.

## Input

Run with Node.js 22 or later, from the skill directory, or use the staged script
path. No arguments, dependencies, network, file writes, or external programs.

```bash
node scripts/audit-source-lineage.mjs < approved-dossier.json
```

Provide one UTF-8 JSON object, at most 64 KiB, with exactly `schemaVersion: 1`
and `claims` (1–32 entries). Each claim has exactly `id`, `version`, and
`observations` (0–64 entries). A claim ID is unique in the dossier. An
observation ID is unique within its claim. IDs and version labels are
case-sensitive tokens of 1–64 ASCII letters, digits, or `._:+-`, starting with
a letter or digit. Version labels are exact; normalize known equivalent
labels during review, not by guessing a version range in the audit.

Each observation has `id`, `version` (an exact label or `null` if unknown),
`status` (`active`, `withdrawn`, `superseded`, or `unknown`), and `kind`:

| Kind | Additional field | Required basis |
|---|---|---|
| `firsthand` | `originId` | Reviewed ID of the underlying observation, input, or test for this exact claim. Reuse it for observations with the same underlying evidence. Assign different IDs only where the reviewed evidence paths are distinct for the claim. |
| `copy` | `sourceId` | ID of the directly referenced record in the same claim. Do not invent a substitute if it is missing or inapplicable. |
| `unknown` | None | Lineage not established. Do not turn opacity into independence. |

Other fields, duplicate JSON members, duplicate IDs in their scope, and invalid
values are rejected. Use compact identifiers, not URLs, excerpts, or secrets.
No inference about identity or live publication status is performed.

## Report

The JSON report has `schemaVersion: 1` and `claims`. Each claim retains `id`
and `version`, and includes a `classification`, `counts`, `originIds` (unique,
ASCII-sorted), and `observations`. Claim and observation order are preserved.

An observation row includes `id`, `classification`, and its `sourceId` if the
input was a copy. Apply the first matching rule:

1. `withdrawn` or `superseded`: `inactive`, with the status as `reason`.
2. Known unequal version: `inapplicable`, with `reason: "version-mismatch"`.
3. Unknown status or version: `unresolved`, with `reason: "status-unknown"`
   (first) or `"version-unknown"`.
4. Eligible firsthand record: `firsthand`, with `originId`.
5. Eligible copy: follow `sourceId` through the same claim to an eligible
   firsthand record. A resolved `copy` carries the root `originId` and contributes
   no additional origin. Otherwise classify `unresolved`, with `reason` of
   `"missing-source"`, `"cycle"`, `"ineligible-source"`, or `"unknown-lineage"`
   for the first blocker. An unknown-kind record itself is `unresolved` with
   `"unknown-lineage"`.

The `counts` keys are `firsthand`, `copy`, `inactive`, `inapplicable`,
`unresolved`, and `independentOrigins` (distinct eligible firsthand origins).
Claim classification is `no-active-origin`, `one-active-origin`, or
`multiple-active-origins`. Malformed or out-of-budget input exits `1` with a
diagnostic on stderr and no report. A valid dossier exits `0` even if it has no
eligible evidence; counts and row reasons express the evidence limits.

The audit does not validate observations, choose authoritative sources, settle
conflicting findings, replace withdrawn evidence, or certify truth.
Report which lineages remain unclear and seek an independent observation
within budget; do not lower verification requirements because the audit ran.
