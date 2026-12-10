# Skills 写作模式库（从 773 个手写 skill 中统计）

> 数据来源：`02-analysis/raw/skills.json`（A-official 573 + B-curated 200），聚合仓库的 872 个批量生成 skill 单独统计，避免污染。

## 1. 章节词汇表（H2 标题词频 Top 40）

| 标题 | 出现次数 | 占比 |
|---|---:|---:|
| when to use this skill | 198 | 26% |
| best practices | 100 | 13% |
| workflow | 85 | 11% |
| when to use | 85 | 11% |
| core concepts | 82 | 11% |
| prerequisites | 69 | 9% |
| overview | 61 | 8% |
| detailed patterns and worked examples | 57 | 7% |
| related skills | 49 | 6% |
| references | 47 | 6% |
| quick start | 47 | 6% |
| troubleshooting | 47 | 6% |
| output format | 32 | 4% |
| quick reference | 24 | 3% |
| purpose | 22 | 3% |
| reference files | 22 | 3% |
| requirements | 21 | 3% |
| common pitfalls | 19 | 2% |
| templates and detailed worked examples | 19 | 2% |
| examples | 17 | 2% |
| process | 17 | 2% |
| common mistakes | 16 | 2% |
| gotchas | 15 | 2% |
| usage | 15 | 2% |
| error handling | 14 | 2% |
| what not to do | 14 | 2% |
| instructions | 13 | 2% |
| detailed worked examples and patterns | 13 | 2% |
| guidelines | 12 | 2% |
| goal | 12 | 2% |
| rules | 11 | 1% |
| sources | 11 | 1% |
| inputs | 11 | 1% |
| core frameworks | 11 | 1% |
| decision trees | 11 | 1% |
| procedure | 10 | 1% |
| installation | 10 | 1% |
| testing | 10 | 1% |
| best practices summary | 10 | 1% |
| fundamental patterns | 10 | 1% |

## 2. 章节顺序原型（前 3 个 H2 的组合）

| 骨架 | 次数 |
|---|---:|
| when to use this skill > core concepts > quick start | 26 |
| when to use this skill > core concepts > templates and detailed worked examples | 17 |
| when to use this skill > core concepts > detailed patterns and worked examples | 15 |
| when to use > core frameworks > decision trees | 10 |
| when to use this skill > detailed patterns and worked examples > best practices | 8 |
| when to use this skill > core concepts > detailed worked examples and patterns | 5 |
| inputs > instructions > output format | 4 |
| configuration variables > generated prompt | 4 |
| prerequisites > workflow steps > error handling | 3 |
| goal > output format > context template | 3 |
| when to use this skill > setup (once per environment) > usage | 3 |
| process > requirements > issue content | 3 |
| project setup > test structure > standard tests | 3 |
| when to use this skill > prerequisites > workflow | 3 |
| workflow > gotchas | 3 |

## 3. 目录布局原型

| 布局 | 次数 | 占比 |
|---|---:|---:|
| single-file | 366 | 47% |
| references | 305 | 39% |
| references+scripts | 25 | 3% |
| references+assets | 22 | 3% |
| scripts | 21 | 3% |
| references+scripts+assets | 21 | 3% |
| assets | 10 | 1% |
| scripts+assets | 3 | 0% |

## 4. description 句式类型

| 类型 | 次数 |
|---|---:|
| other | 480 |
| imperative-verb | 225 |
| imperative-use-verb | 67 |
| noun-phrase-capability | 1 |

触发信号覆盖率（手写样本 n=773）：

- 含 `Use when / Use if` 触发句：439（57%）
- 含 ≥2 处 when 条件（触发列举）：88（11%）
- 含举例（e.g./such as/for example）：36（5%）
- 直接引用用户原话：104（13%）

## 5. 正文体量分布（手写样本）

| 区间 | 数量 |
|---|---:|
| 15-30KB (large, reference-heavy) | 89 |
| 6-15KB (detailed) | 308 |
| >30KB (very large) | 23 |
| 2-6KB (standard) | 272 |
| 0.5-2KB (compact) | 77 |
| <0.5KB (stub-ish) | 4 |

## 6. 高分 description 实例（可直接仿写）

### `globestudio`（github-awesome-copilot，749 字符）

> Creates, edits and embeds dotted world maps and animated 3D globes with Globestudio (globestudio.app), a free open source studio with 21 looks. Use when the user wants a dotted map, a dotted or 3D globe, a spinning earth or a stylized world map for a website hero, background, slide, social post or video; when they paste a globestudio.app link or a ?c= config; or when code uses @globestudio/react, @globestudio/element, the globe-studio web component or globestudio.app/embed. Also use it to highlight a country, continent or region, plot points and arcs, match brand colors, or prepare PNG, SVG, GLB, MP4, WebM or GIF exports. Not for interactive tiled maps, routing, geocoding or GIS analysis (Mapbox, MapLibre, deck.gl), or for ordinary charts.

### `poka-yoke`（github-awesome-copilot，859 字符）

> Mistake-proof code so misuse cannot be expressed, rather than warning against it. Use when designing an interface, schema, or state machine and the user wants it hard to get wrong ("make invalid states unrepresentable", "so callers cannot screw it up", "type-safe API", "pit of success"); when auditing existing code for footguns ("what could bite us here", "what is easy to misuse", "poka-yoke this repo", "review this diff for ways to get it wrong"); or when a bug has recurred and the fix must close the class rather than the case ("make sure this never happens again", "this is the third time"). Especially for money, auth, permissions, deletion, migrations, and pipelines where failure is silent. Classifies every finding by what happens when the mistake occurs and how the device notices, which is what keeps it from collapsing into generic code review.

### `react18-lifecycle-patterns`（github-awesome-copilot，613 字符）

> Provides exact before/after migration patterns for the three unsafe class component lifecycle methods - componentWillMount, componentWillReceiveProps, and componentWillUpdate - targeting React 18.3.1. Use this skill whenever a class component needs its lifecycle methods migrated, when deciding between getDerivedStateFromProps vs componentDidUpdate, when adding getSnapshotBeforeUpdate, or when fixing React 18 UNSAFE_ lifecycle warnings. Always use this skill before writing any lifecycle migration code - do not guess the pattern from memory, the decision trees here prevent the most common migration mistakes.

### `parallel-feature-development`（wshobson-agents，627 字符）

> Coordinate parallel feature development with file ownership strategies, conflict avoidance rules, and integration patterns for multi-agent implementation. Use this skill when decomposing a large feature into independent work streams, when two or more agents need to implement different layers of the same system simultaneously, when establishing file ownership to prevent merge conflicts in a shared codebase, when designing interface contracts so parallel implementers can build against each other's APIs before they are ready, or when deciding whether to use vertical slices versus horizontal layers for a full-stack feature.

### `team-composition-patterns`（wshobson-agents，553 字符）

> Design optimal agent team compositions with sizing heuristics, preset configurations, and agent type selection. Use this skill when deciding how many agents to spawn for a task, when choosing between a review team versus a feature team versus a debug team, when selecting the correct subagent_type for each role to ensure agents have the tools they need, when configuring display modes (tmux, iTerm2, in-process) for a CI or local environment, or when building a custom team composition for a non-standard workflow such as a migration or security audit.

### `on-call-handoff-patterns`（wshobson-agents，622 字符）

> Master on-call shift handoffs with context transfer, escalation procedures, and documentation. Use this skill when transitioning on-call responsibilities between engineers and ensuring the incoming responder has full situational awareness, when writing a shift summary that captures active incidents, ongoing investigations, and recent changes, when handing off mid-incident so a fresh engineer can take over the incident commander role without losing context, when onboarding a new engineer to the on-call rotation for the first time, or when auditing and improving the quality of existing handoff processes across teams.

### `python-design-patterns`（wshobson-agents，650 字符）

> Python design patterns including KISS, Separation of Concerns, Single Responsibility, and composition over inheritance. Use this skill when designing a new service or component from scratch and choosing how to layer responsibilities, when refactoring a God class or monolithic function that has grown too large, when deciding whether to add a new abstraction or live with duplication, when evaluating a pull request for structural issues like tight coupling or leaking internal types, when choosing between inheritance and composition for a new class hierarchy, or when a codebase is becoming hard to test because of entangled I/O and business logic.

### `board-ops`（mcp-servers，369 字符）

> gh recipes for the Servers V2 project board (#43): add an issue's card, move its Status, set or change its Priority, delete a card, and recover from a deleted single-select option. Use when moving a card between columns; when setting Status or Priority; when an option ID is rejected; before editing a board field's options; or when cards lost their Status or Priority.

### `client-smoke`（mcp-servers，370 字符）

> Drive a locally built server with a real client: the Inspector CLI (scripted), the Inspector web UI (through Playwright) and an LLM client. Use when smoke-testing a server change; when calling a tool, reading a resource or getting a prompt from the command line; when choosing a protocol era; or when the Inspector CLI will not connect to, or misreads, a server command.

### `issue-create`（mcp-servers，351 字符）

> Create a tracked issue in this repo end to end — duplicate check, v2 label, type label, server-scope label, milestone, board card, Status and Priority. Use when asked to file, create, open or raise an issue; when picking its labels or its milestone; when checking whether one already exists; or when work discovered mid-task needs an issue of its own.

### `local-dev`（mcp-servers，318 字符）

> Install, build and run a server from this checkout. Use when starting a server locally over stdio, SSE or Streamable HTTP; when pointing npx, uvx or an MCP client config at the local build; when a running server still shows old code, or dist is missing; when setting up a git worktree; or when adding an overrides pin.

### `pr-flow`（mcp-servers，379 字符）

> Take an issue through to a PR in this repo and close it out after merge. Use when asked to open, create or submit a PR; when naming a branch; when signing off commits or repairing a missing Signed-off-by; when recording client evidence for a PR; when requesting a Copilot review, answering its comments or deciding whether to run another round; or when closing out after a merge.

