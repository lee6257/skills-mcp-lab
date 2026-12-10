# 多宿主映射：一份 skill 如何在多个 agent 宿主间复用

> 目标：`SKILL.md` 正文保持**零宿主假设**，把差异集中到本文件。语料证据：`obra/superpowers` 用 12 份插件清单（`.claude-plugin`、`.codex-plugin`、`.cursor-plugin`、`.agents`、`.opencode`、`.pi` …）共享同一份 `skills/`；正文只命名"动作"，不命名"工具"。

## 1. 通用约定（所有宿主都一样）

| 项 | 值 |
|---|---|
| 入口文件 | `<skill>/SKILL.md`（全大写） |
| 必需 frontmatter | `name`（kebab-case，与目录同名）、`description`（≤1024，含触发条件） |
| 可选标准字段 | `license`、`allowed-tools`、`metadata`、`compatibility` |
| 附加目录 | `references/`、`scripts/`、`assets/` |
| 触发机制 | 模型只读 name + description 决定是否加载 |

## 2. 宿主差异表

| 宿主 | 技能目录 | 专有字段 | 校验方式 | 注意事项 |
|---|---|---|---|---|
| **Claude Code**（Anthropic） | 仓库 `.claude/skills/<name>/`；用户级 `~/.claude/skills/` | `disable-model-invocation`、`argument-hint`、`user-invocable` | `claude plugin validate`；生产仓库还会自建 `verify:skills` 解析 frontmatter | YAML 解析失败 → 描述为空 → 永不自动触发；技能列表有预算，溢出按最少使用丢弃 |
| **Codex / 通用 agent** | `.agents/skills/` 或 `.codex/skills/`（各仓库自定） | 无标准扩展 | 自行解析 frontmatter | 只依赖 name/description，最保守 |
| **Cursor** | `.cursor/skills/`；也可用 `.cursor/rules` | 规则文件语法不同 | 无统一校验 | 技能包保留 SKILL.md 主体，另加薄适配层（rules 指向 SKILL.md） |
| **DeepSeek Harness（DSH）** | 会话技能目录 `skills/<name>/SKILL.md` | 同通用约定 | `skill` 工具加载；列表在系统提示中呈现 | description 决定触发；`references/` 按需读取 |
| **Gemini CLI / 其它** | 各仓库约定 | 可能有 `gemini-extension.json` 等清单 | 各自校验 | 参考 superpowers 做法：只加清单，不改技能正文 |

## 3. 跨宿主的三种做法

### 做法 A：单一 `skills/` + 多份清单（推荐）

```
repo/
├── skills/<name>/SKILL.md        # 只写一次
├── .claude-plugin/plugin.json    # 各宿主清单（薄）
├── .codex-plugin/manifest.json
├── .cursor-plugin/manifest.json
└── AGENTS.md                     # 会话启动注入的入口说明
```

- 优点：正文唯一，修一次全宿主生效。
- 关键：清单必须**自动/强制**生效（会话启动注入），否则用户没装就永远不触发。

### 做法 B：单文件 + 宿主适配章节

- 一个 SKILL.md 内用「## 宿主差异」小节列出各宿主命令差异。
- 适合：技能本身很小、不想维护清单。
- 缺点：正文变长，且宿主专属内容会污染通用阅读。

### 做法 C：每个宿主一份（不推荐）

- 复制粘贴导致漂移；除历史遗留外不要用。

## 4. 必须避免的宿主耦合

| 耦合 | 后果 | 替代写法 |
|---|---|---|
| 正文写死工具名（如 `Read`、`Grep`、`Bash`） | 换宿主后工具名不存在 | 写动作：「读取目标文件」「用搜索工具定位」；确需工具名时放 `allowed-tools` |
| 写死绝对路径（`/home/me/...`、`C:\Users\...`） | 换机器即失效 | 相对 skill 目录，用脚本内 `import.meta.dirname` 解析 |
| 依赖宿主专有字段做核心逻辑 | 其它宿主忽略该字段 → 行为丢失 | 专有字段只做增强，核心逻辑靠正文 |
| 依赖会话级自动注入 | 未注入则不触发 | 在 README/AGENTS.md 明确安装步骤，并提供手动 `/name` 入口 |
| 假设技能列表无限长 | 描述被截断/条目被丢弃 | 关键用例写在前 120 字符；控制总数与总长度 |

## 5. 迁移检查清单

- [ ] 正文无工具名硬编码（`grep` 一遍工具名）
- [ ] 无绝对路径
- [ ] 无宿主专有字段承担核心逻辑
- [ ] `description` 在中英两种提问下都能命中（混排关键词）
- [ ] 目标宿主的技能目录已就位，且 `SKILL.md` 能被其解析器读到
- [ ] 手动调用（`/name` 或等价入口）可用
- [ ] 触发验收：用一句真实用户原话，确认目标宿主自动加载
