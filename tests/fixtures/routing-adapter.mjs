let input = '';
for await (const chunk of process.stdin) input += chunk;

const request = JSON.parse(input);
let selectedSkills = ['requirements-and-spec-writing'];
if (/unfamiliar repository.*entry points|architecture boundaries.*safest change site/i.test(request.prompt)) {
  selectedSkills = ['codebase-exploration'];
}
if (/README, command reference, and changelog|remain accurate after.*CLI change/i.test(request.prompt)) {
  selectedSkills = ['documentation-maintenance'];
}
if (/third-party Agent Skill.*provenance|licensing.*instruction safety/i.test(request.prompt)) {
  selectedSkills = ['external-skill-review'];
}
if (/restructure this module.*dead code|without changing observable behavior/i.test(request.prompt)) {
  selectedSkills = ['refactoring-and-dead-code-removal'];
}
if (/repository-specific agent instructions|commands, conventions, and safety boundaries/i.test(request.prompt)) {
  selectedSkills = ['repository-agent-bootstrap'];
}
if (/evidence-linked decision graph|architecture claims.*code, tests, and commits|accepted architecture decision.*\.shadow graph/i.test(request.prompt)) {
  selectedSkills = ['shadow-architecture'];
}
if (/new Agent Skill.*valid frontmatter|progressive disclosure.*activation prompts|portable Agent Skill.*valid frontmatter.*progressive disclosure/i.test(request.prompt)) {
  selectedSkills = ['skill-creator'];
}
if (/reproduce this failing test|root cause.*exact error output/i.test(request.prompt)) {
  selectedSkills = ['systematic-debugging'];
}
if (/before reporting.*complete|fresh targeted validation.*original symptom/i.test(request.prompt)) {
  selectedSkills = ['verification-before-completion'];
}
if (/current version of this external API|primary documentation.*authoritative URLs/i.test(request.prompt)) {
  selectedSkills = ['web-research-and-verification'];
}
if (/existing CLI, direct MCP tools|agent integration.*CLI.*code-execution adapter|MCP setup exposes.*tools.*agent-facing interface|Benchmark direct MCP calls.*code-over-MCP|agent-facing wrapper.*SDK/i.test(request.prompt)) {
  selectedSkills = ['agent-tool-interface-design'];
}
if (/Wayfinder.*decision map|claim one.*frontier.*decision|too ambiguous for a spec.*open questions|open (?:design )?questions and research spikes.*across sessions/i.test(request.prompt)) {
  selectedSkills = ['wayfinder-planning'];
}
if (/pull request|staged patch/i.test(request.prompt)) selectedSkills = ['code-review'];
if (/rebase this completed feature branch|atomic commit.*pull request/i.test(request.prompt)) {
  selectedSkills = ['git-and-pr-workflow'];
}
if (/authentication|threat model|OAuth confused-deputy/i.test(request.prompt)) {
  selectedSkills = ['security-review'];
}
if (/approved specification|sequence the accepted|interface specification (?:is|are) approved/i.test(request.prompt)) {
  selectedSkills = ['planning-and-task-breakdown'];
}
if (/Wayfinder handoff.*specification is approved/i.test(request.prompt)) {
  selectedSkills = ['planning-and-task-breakdown'];
}
if (/approved migration|assigned in parallel/i.test(request.prompt)) {
  selectedSkills = ['planning-and-task-breakdown'];
}
if (/separate git worktrees|dependency waves/i.test(request.prompt)) {
  selectedSkills = ['parallel-worktree-delivery'];
}
if (/suspiciously green|production mutation/i.test(request.prompt)) {
  selectedSkills = ['verification-discipline'];
}
if (/feature test-first|failing behavior test/i.test(request.prompt)) {
  selectedSkills = ['test-driven-development'];
}
if (/GitHub-hosted Copilot cloud-agent task|observed session model.*task URL/i.test(request.prompt)) {
  selectedSkills = ['copilot-cloud-agent'];
}
if (/bounded read-only Shadow scan|candidate observations still contain unsupported claims/i.test(request.prompt)) {
  selectedSkills = ['shadow-observe'];
}
if (/candidate observations.*compare (future-state|target) architectures|future-state Shadow? proposal.*no human approval|future-state proposal.*human approval.*missing/i.test(request.prompt)) {
  selectedSkills = ['shadow-dream'];
}
if (/explicit human approval.*record.*\.shadow|already reviewed current-state architecture decision|approved decision still needs to be recorded and indexed/i.test(request.prompt)) {
  selectedSkills = ['shadow-architecture'];
}
if (/read-only validate the \.shadow graph|approved decisions and implementation are updated.*read-only check/i.test(request.prompt)) {
  selectedSkills = ['shadow-drift'];
}
if (/deduplicate against open.*tracker issues|split the XL epic into bounded S\/M issues/i.test(request.prompt)) {
  selectedSkills = ['issue-backlog-authoring'];
}
if (/not filing tracker issues.*ordered implementation tasks/i.test(request.prompt)) {
  selectedSkills = ['planning-and-task-breakdown'];
}
if (/headless browser across desktop and mobile viewports.*screenshots/i.test(request.prompt)) {
  selectedSkills = ['browser-ui-verification'];
}
if (/choose a visual direction/i.test(request.prompt)) {
  selectedSkills = ['ui-design-direction'];
}
if (/write DESIGN\.md from our actual/i.test(request.prompt)) {
  selectedSkills = ['ui-design-system'];
}
if (/repair an action row.*fix the shared layout/i.test(request.prompt)) {
  selectedSkills = ['ui-implementation-standards'];
}
if (/critique the supplied captures/i.test(request.prompt)) {
  selectedSkills = ['ui-design-review'];
}
if (/specify D-pad focus neighbors/i.test(request.prompt)) {
  selectedSkills = ['game-ui-design'];
}
if (/playtest the running Phaser game/i.test(request.prompt)) {
  selectedSkills = ['game-ui-verification'];
}
if (/paired comparison of our revised skill.*sealed final cases/i.test(request.prompt)) {
  selectedSkills = ['skill-eval-design'];
}
if (/paired skill evaluation tied.*promote the skill/i.test(request.prompt)) {
  selectedSkills = ['skill-eval-design'];
}
if (/backend unit tests and linter in the terminal.*no browser UI/i.test(request.prompt)) {
  selectedSkills = ['verification-before-completion'];
}
if (/whole-codebase quality audit across 100% of runtime files/i.test(request.prompt)) {
  selectedSkills = ['codebase-quality-audit'];
}
if (/Review only this pull request diff.*without auditing unrelated files/i.test(request.prompt)) {
  selectedSkills = ['code-review'];
}
if (/structurally distinct interactive HTML prototypes.*switcher page/i.test(request.prompt)) {
  selectedSkills = ['ui-prototype-exploration'];
}
if (/zero-CDN single-file overview\.html briefing/i.test(request.prompt)) {
  selectedSkills = ['visual-html-briefing'];
}
if (/Update the repository README, API reference, and CHANGELOG\.md in Markdown/i.test(request.prompt)) {
  selectedSkills = ['documentation-maintenance'];
}
if (/Reconcile this paused session handoff against live Git branches.*sibling agent claims/i.test(request.prompt)) {
  selectedSkills = ['session-handoff-and-recovery'];
}
if (/Dispatch a fresh parallel Git worktree fleet.*merge them one by one/i.test(request.prompt)) {
  selectedSkills = ['parallel-worktree-delivery'];
}
if (/independent agent sessions share one local Git repository.*shared test database/i.test(request.prompt)) {
  selectedSkills = ['local-session-coordination'];
}
if (/proposed business PRD.*customer problem/i.test(request.prompt)) {
  selectedSkills = ['product-management'];
}
if (/churned customers.*non-leading interviews/i.test(request.prompt)) {
  selectedSkills = ['product-discovery'];
}
if (/competitors, substitutes.*TAM\/SAM\/SOM/i.test(request.prompt)) {
  selectedSkills = ['product-market-research'];
}
if (/product opportunities with RICE.*outcome roadmap/i.test(request.prompt)) {
  selectedSkills = ['product-strategy-prioritization'];
}
if (/sample-ratio mismatch.*practical lift.*A\/B test/i.test(request.prompt)) {
  selectedSkills = ['product-metrics-experimentation'];
}
if (/positioning, launch channels.*phased rollout.*beta/i.test(request.prompt)) {
  selectedSkills = ['product-launch-planning'];
}

process.stdout.write(JSON.stringify({
  selectedSkills,
  inputTokens: 16,
  outputTokens: 2,
}));