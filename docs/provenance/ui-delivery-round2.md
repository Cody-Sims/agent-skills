# UI delivery: Round 2 provenance index

See [the paired comparison history](ui-delivery.md#paired-comparison-history)
for results and limits. The preregistration documents belong in
`ui-delivery-round2/` next to this index. Other paths below identify retained
evaluation artifacts outside this repository. SHA-256 values bind bytes;
they do not confer approval.

## Preregistration trail

| Document | Role | SHA-256 |
|---|---|---|
| `ui-delivery-round2/PROTOCOL.md` | Suite design, independence, controls, and run rules | `882c0fe336e5c085d0dba20973016a099348e3e2997e442793333853184ae8ce` |
| `ui-delivery-round2/PREREG-dev-and-gate.md` | Original development plan, model-selection rule, and decision rule | `b28701128b724d0dbfec5e0cebe49146fbe4e2085fb02686a392b723654440b1` |
| `ui-delivery-round2/PREREG-addendum-1.md` | Gate-model eligibility amendment; discloses that development results had been seen | `b1979a6bcdfed363ae9e3dc7d5ec6ac5218a734b423567b5ff6d87f3f105799c` |
| `ui-delivery-round2/PREREG-addendum-2.md` | Replicated finals, symmetric voiding, and the single format-rerun rule | `65ff63c5074ea72387eb91f75ca09187d57b3478d3f0006b4a6ac7ffca90d716` |
| `ui-delivery-round2/PREREG-addendum-2b.md` | Pre-freeze audits and frozen instrument; no change to the decision rule | `f6c24af9ea5d7b07db104508bcdf8ac2f2f9c545306c40b0e41205c8f294af2a` |
| `ui-delivery-round2/PREREG-addendum-3.md` | Separate repair experiment for `skill-eval-design`; discloses the post-failure oracle repair and its limits ([record](ui-delivery-oracle-repair.md)) | `56ab750bdf756bf27c774b9087bc30f64f7770436d81f2cec7ea031656a81c47` |

## Freeze and result records

| Artifact | SHA-256 |
|---|---|
| Freeze manifest, `frozen-r2.json` | `82df041ba48106872ae4f0ca6234da38a7e2ef3f2b8b0715fe474621561d7153` |
| Runner v2.1g composite (`runnerSha256`, unchanged from v2.1f) | `0c252d5791cc203a104f321027e0da465196ca3f11ced9dc674ba9eedcaf02e2` |
| Runner per-file hashes and hardening record, `runner-v2-report.md` | `944727dd111f67ae693df7539f573c17718e1bf2846a0f577136bd1819fdad4b` |
| Authorized plan, `plan-r2.json` | `bd9611b668354888b29f8b3ece23268ae0cdd552c60dc088b846ac83e85716a4` |
| Replicated suite manifest, `suites-r2/final-x3/manifest.json` | `ec4b5abb5e2a27138f679a94aea496709b99190709d8ba3ec8285ff68c1c8b44` |
| Summary tool, `summarize-r2.mjs` | `a6ed73cdaaecda710379aeffda1db4251ecc5c744e46dac61686b54330596380` |
| Active run summary, `summary-final-r2.json` | `19b20eef6baa906ea384e726074d32584199e87b4603357c28cc97d87ed2b396` |
| Final `run.json` digest list, `final-run-digests.txt` | `142462a09c2629aeb4c1df389c44c5e4bf8b773e60fd1231915ccb44ab0ab029` |
| Incomplete final diagnosis, `audit-r2/final-failure-sed/diagnosis.json` | `d0c20c8d6133559f09424714a7e4107fe1f9db52a83fe714832ddad4b4751d2c` |
| Round 1 summary, `round1-summary.json` | `91d48940a73925d2d0031f9e4d2009954ed03c0b28380affc1175cd6c2da4165` |

The digest list binds 13 completed final records, including the diagnostic
first prototype run and its permitted rerun. The incomplete
`skill-eval-design` attempt has no completed `run.json`.

| Model | Final run | `run.json` SHA-256 |
|---|---|---|
| `claude-haiku-5.5` | `browser-ui-verification` | `1e7c6c945a3f137afdf052d107f7e102d39edf722f694faf445faceecd165be0` |
| `claude-haiku-5.5` | `game-ui-design` | `98f4bfbe808c7ed4924cbac98293f96b955c65bcd3a19269145829c97c393e3e` |
| `claude-haiku-5.5` | `game-ui-verification` | `788b0f871f9d55d432bd9f659862c779a6f198858d2f874f1cef065108584aee` |
| `claude-haiku-5.5` | `ui-design-direction` | `e4912c5eeb15a5bb66bbd42c324f9a5cac14a9cf8c2dbf872a417ef4f347553e` |
| `claude-haiku-5.5` | `ui-design-review` | `b9c8b87c6348485aba35fa045617e271e4843a00634a16bdf0a6d65d7f49bdab` |
| `claude-haiku-5.5` | `ui-design-system` | `acfb64a5b535a4bfac8b89e4f019c2f516165aebac5c70391b6c8ddccf85e305` |
| `claude-haiku-5.5` | `ui-implementation-standards` | `7a5c7866573915b6851bfb60be99b2861738e52cac29bd9c305eb4685c07f823` |
| `claude-haiku-5.5` | `ui-prototype-exploration` (first) | `5588e9d65936a11c9e40bea0674b22cf2d0704d9d719f77e91c3936f98915bce` |
| `claude-haiku-5.5` | `ui-prototype-exploration` (rerun) | `03b2bd39a07a316bb09b6a5d2f6c66ae8ad23f455f7124a2258e78d890399e9a` |
| `gpt-6.1-sol` | `browser-ui-verification` | `3f5233ce4dfcecbf95cd88fd793af18e1349aae1242d44938ccb8c452f4a0210` |
| `gpt-6.1-sol` | `game-ui-design` | `2ef1f47b6266f2dcde8caaef664b8c9107ed0e1230bd1c33c9ff7725e7c45db2` |
| `gpt-6.1-sol` | `ui-design-review` | `1088646b326b5c8feb24d78e3780e4831acc4e420f97b9ac28009b957e44274e` |
| `gpt-6.1-sol` | `ui-design-system` | `3bd0faaf193d39ad14d36465de8ec8c5e0962c59626f91e5ebbd047ba0d28389` |

## Independent audit records

The six reviews in Addendum 2b are v2.1 through v2.1f. Counts are report
entries, not counts of unique defects; where indicated they include
residuals or observations.

| Report in `audit-r2/` | Verdict | Finding entries | SHA-256 |
|---|---|---:|---|
| `runner-v21-audit.json` | NO-GO | 4 | `3497ba701c86729ff9fda4aab15a8d04696de80db3cb1485aec45212601d89b0` |
| `runner-v21b-audit.json` | NO-GO | 4 | `ea290d253e111e0fd2adccef649ea5af04c19c5d1898f6148cf9558b7e7bff1a` |
| `runner-v21c-audit.json` | NO-GO | 11 (includes 1 residual) | `8fee26cb06b3255535adc1256755fde8b8f2438913103b4e3fae24cdd7a3eefa` |
| `runner-v21d-audit.json` | NO-GO | 9 (includes 3 observations and 1 residual) | `00cbf2f1bcd7404f6c877eacccd6122c42eb4b9b00f7d4f0572a6d551577fb4d` |
| `runner-v21e-audit.json` | NO-GO | 3 (includes 1 residual) | `f1a84364598d90289dfed8d990b4fde895f8fb6af835a20d230b41251b734051` |
| `runner-v21f-audit.json` | NO-GO | 1 | `e129e3967dc04e9f5a59eedd4a01464e82359c61f0c593fc2101f3e68d37c2f3` |
| `runner-v21g-confirmation.json` | GO | — (confirmation) | `95cf1b0a724ab7b64668772e2540ceb5ba38d0a20f661b053ebc09e3b4ce1bfd` |
| `runner-v2-audit.json` (earlier v2 review) | `block` | 14 | `30b258568708227295cf2cc16aff9fe01c05ce7a3071266c9fef3b7e6a0f1229` |

The separate fuzz record, `audit-r2/runner-v21b-fuzz.json` (not an audit
verdict), has SHA-256
`95221dbe00cd19f8a899efeffe11ed091260fdaa84550ab71cd83442245900c8`.
