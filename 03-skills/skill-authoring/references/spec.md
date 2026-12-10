# SKILL.md 格式硬约束

> 来源：`anthropics/skills`（`skill-creator/SKILL.md`、`spec/agent-skills-spec.md`、`scripts/quick_validate.py`、`template/SKILL.md`）；`obra/superpowers/skills/writing-skills/references/anthropic-best-practices.md`；`modelcontextprotocol/servers/AGENTS.md`（生产级 skill 治理）；以及 `agentskills.io/specification`（官方规范现址）。语料统计见 `05-reports/pattern-library.md`。

## 1. 文件与目录

| 项 | 硬约束 | 说明 |
|---|---|---|
| 入口文件 | 必须是 skill 根目录下的 `SKILL.md`，**全大写** | `skill.md` / `Skill.md` 在大小写敏感的文件系统上等于没有 |
| 目录名 | kebab-case（`[a-z0-9-]+`），且**等于 frontmatter 的 `name`** | 宿主按目录加载，不一致会造成「列表里一个名、调用时另一个名」 |
| 目录内 `README.md` | **禁止** | 官方约定所有说明写进 `SKILL.md` 或 `references/` |
| 标准子目录 | `references/`、`scripts/`、`assets/` | 三者用途不同，见第 4 节 |
| 位置 | 用户级技能目录 或 仓库内 `.claude/skills/<name>/`、`.github/skills/<name>/` 等 | 宿主差异见第 6 节 |

## 2. frontmatter

首行必须是 `---`，第二段 `---` 结束。**YAML 解析失败时宿主会得到一个空 description：`/name` 手动调用仍可用，但永远不会被模型自动触发**——这是最隐蔽的失效方式。

```yaml
---
name: my-skill-name          # 必填，kebab-case，≤64 字符
description: "做什么 + 3-6 条触发情境 + 覆盖范围"   # 必填，≤1024 字符
license: MIT                 # 可选（第三方 skill 常用）
allowed-tools: Read, Grep, Bash  # 可选：限制可用工具（逗号分隔）
---
```

字段规则：

| 字段 | 必填 | 约束 | 常见错误 |
|---|---|---|---|
| `name` | 是 | kebab-case；≤64；与目录同名 | 用下划线/空格/大写；与目录不一致 |
| `description` | 是 | ≤1024 字符；必须含触发条件；首句说清用途 | 只写能力不写场景；过长被截断；含 `#`/`:` 未加引号导致解析失败 |
| `license` | 否 | SPDX 标识 | 分发第三方内容时缺失（合规风险） |
| `allowed-tools` | 否 | 逗号分隔工具名 | 写成数组或空格分隔；与实际使用不符 |
| `disable-model-invocation` | 否（Claude Code 扩展） | 布尔；**默认 `false`** | 设 `true` 导致模型永不自动调用，且其它 skill 也无法引用它 |
| `argument-hint` / `user-invocable` | 否（宿主扩展） | 宿主特定 | 跨宿主复用时未在 `references/hosts.md` 说明 |
| `version` / `metadata` | 否（宿主扩展） | 宿主特定 | 被当作标准字段依赖后换宿主丢失 |

**YAML 引号规则**（生产事故高发）：

- 值里含 `#`、`:`、`{`、`}`、`[`、`]`、`&`、`*`、`!`、`|`、`>`、`@`、`` ` `` → 整段加双引号。
- 长 description 用双引号单行写到底，或使用折叠块：

```yaml
description: >
  多行折叠写法：这里写用途，
  这里写 Use when 触发列表。
```

- 不要用未转义的中文全角冒号后接空格来「绕过」——规范里它就是 YAML 分隔符。

## 3. 体量

| 指标 | 建议 | 依据 |
|---|---|---|
| 主文件行数 | ≤ 300 行（硬性 > 500 行应拆分） | 语料中 6–15KB 占 31%、15–30KB 占 35%；超过 ~20KB 时几乎都伴随「细节本可外置」 |
| 主文件字符数 | ≤ 20KB | 同上；官方文档反复强调「context window is a public good」 |
| 单个 `references/` 文件 | ≤ 400 行，单一主题 | 便于按需读取 |
| skill 目录总体积 | ≤ 5MB（大素材外置或改为 MCP Resource） | 需整体分发的技能包 |
| 单文件 | ≤ 5MB | 超过会被审查工具与版本控制拖慢 |

**正文中禁止**：

- `$0`–`$9`、`$ARGUMENTS`、`${...}`：宿主在调用带参数技能时会做变量替换，脚本里的 awk 字段/位置参数会被改写（生产仓库已把这条写进治理规则）。
- 硬编码绝对路径（`C:\Users\...`）、内部 URL、凭据、token。
- 与仓库级 `AGENTS.md` 重复的常驻规则（重复的两份必然不同步）。

## 4. references / scripts / assets 的分工

| 目录 | 放什么 | 不该放什么 | 主文件义务 |
|---|---|---|---|
| `references/` | 规范条文、字段表、判据、长示例、平台差异 | 主流程（主流程应在 SKILL.md） | 必须写「何时读哪个文件」 |
| `scripts/` | 确定性操作：校验、生成、抓取、评分、转换 | 需要人机交互的逻辑、隐式依赖 | 必须写运行命令、依赖、退出码含义 |
| `assets/` | 模板文件、示例工程、素材、配置骨架 | 可执行逻辑 | 必须写「复制哪个、替换哪几处」 |

脚本规范：

- 优先**零依赖**（Node 内置模块 / Python 标准库），否则在 SKILL.md 中列出依赖与安装命令。
- 路径以 skill 目录为基准解析（`path.resolve(import.meta.dirname, '...')`），不要用当前工作目录。
- 失败必须**非 0 退出**并输出可读原因；成功输出可被机器解析（`--json`）。
- 不要写交互式提示（`readline`/`input()`）；agent 环境下会挂起。
- 破坏性操作（删除/覆盖）必须默认 dry-run，并要求显式 `--apply`。

## 5. description 的硬边界

- **上限 1024 字符**（超长被宿主截断）。
- **技能列表有总预算**：列表溢出时宿主会按"最少使用"丢弃条目，因此**每条 description 的关键用例必须放在最前面**。
- 模型只能用 `name` + `description` 判断是否加载；正文再优雅也无法弥补 description 不可判定。

## 6. 宿主差异速查

| 宿主 | 技能位置 | 专有字段 | 备注 |
|---|---|---|---|
| Claude Code（Anthropic） | `.claude/skills/<name>/SKILL.md`、用户级 `~/.claude/skills/` | `disable-model-invocation`、`argument-hint`、`user-invocable` | 官方 `claude plugin validate` 校验；YAML 错误→空描述 |
| Codex / 通用 agent | `.agents/skills/`、`.codex/skills/`（仓库各异） | 无标准扩展 | 只依赖 `name`/`description` |
| Cursor | `.cursor/skills/` 或 `.cursor/rules`（规则型） | 规则文件语法不同 | 技能包需保留 SKILL.md 主体，另加薄适配层 |
| DeepSeek Harness（DSH） | 会话技能目录（`skills/<name>/SKILL.md`） | 同通用约定 | 技能列表在系统提示中呈现，description 决定触发 |
| 多宿主仓库 | 一份 `skills/` + 各自的插件清单元数据 | 由插件清单承载 | 例：`obra/superpowers` 用 `.claude-plugin`/`.codex-plugin`/`.cursor-plugin` 等目录各放一份清单，`skills/` 只写一次 |

**做法**：正文保持零宿主假设；把宿主差异集中到 `references/hosts.md`（字段映射、目录位置、校验命令），一页说明。

## 7. 校验清单（可直接交给 `scripts/validate_skill.mjs`）

1. `SKILL.md` 存在、首行 `---`、frontmatter 闭合
2. `name` 存在、kebab-case、≤64、与目录一致
3. `description` 存在、≤1024、≥60、含触发词
4. 正文 ≥400 字符、≤30KB；有 H1
5. 引用的 `references/`、`assets/` 文件真实存在
6. 无 TODO/TBD 残留；无 `README.md`
7. 单文件 ≤5MB；目录 ≤50MB
8. `allowed-tools` 为逗号分隔列表
