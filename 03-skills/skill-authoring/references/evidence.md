# 证据索引：每条规则从哪里来

> 本文件是 `skill-authoring` 的可追溯性证明。规则不是凭经验写的，逐条对应语料中的文件、统计或生产实践。
> 统计口径：`02-analysis/raw/skills.json`（963 个 SKILL.md，其中手写 91 个）、`05-reports/pattern-library.md`。

## 1. 格式硬约束

| 规则 | 证据 |
|---|---|
| `SKILL.md` 全大写、位于 skill 根目录 | `01-corpus/skills/anthropics-skills/skills/skill-creator/SKILL.md`；`skills/skill-creator/scripts/quick_validate.py` L42（文件名与目录校验） |
| 第 1 个字符必须是 `---`，UTF-8 无 BOM | `quick_validate.py` L23–29 |
| `name` ≤64、`^[a-z0-9-]+$`、无连续/首尾连字符 | `quick_validate.py` L65–71 |
| `description` ≤1024 字符、不得含 `<` `>` | `quick_validate.py` L80–92；官方样本中唯一违规者是自家 `claude-api`（1068 字符）——实测 19 PASS / 1 FAIL |
| frontmatter 顶层键仅 `{name, description, license, allowed-tools, metadata, compatibility}` | `quick_validate.py` 的允许键表；`references/spec.md` 第 2 节 |
| 禁止目录内 `README.md` | `skill-creator/SKILL.md`（示例结构只含 SKILL.md/references/scripts/assets） |
| 打包排除 `__pycache__`、`node_modules`、`*.pyc`、`.DS_Store`、根层 `evals/` | `skill-creator/scripts/package_skill.py` L20–24 |
| 正文不得含 `$0`–`$9`、`$ARGUMENTS` | `01-corpus/mcp-servers/mcp-servers/AGENTS.md`（宿主会做变量替换，脚本参数会被改写） |
| `SKILL.md` ≤499 行（企业硬门） | `01-corpus/skills/aws-apex-skills/docs/design/skill-design.md` 与 ADR；其 13 项确定性检查 + 6 个 CI job 保证 29 个 skill 同形 |

## 2. description

| 规则 | 证据 |
|---|---|
| 触发信息只能靠 description | `skill-creator/SKILL.md` L67 "All 'when to use' info goes here, not in the body."；语料中 59% 的手写 description 含 `Use when` |
| 200–1024 字符为有效区间 | 官方/企业样本 description 中位数 379 字符、p90 ≈1000（`skills-summary.json` A-official 分层） |
| 写流程进 description 会让 agent 跳过正文 | `02-analysis/notes/02-skills-community-enterprise.md` 实测：写入「code review between tasks」后只评审 1 次，正文要求 2 次 |
| 引用用户原话提升触发率 | 手写样本中 24/91 直接引用用户措辞；官方 `docx`/`xlsx` description 用 "even casually" 覆盖随口说法 |
| 技能列表有总预算、超长先截断后丢弃 | `01-corpus/mcp-servers/mcp-servers/AGENTS.md`（"Keep the listing inside its budget... dropping the least-invoked entries first"）；APEX 28 条 description 合计 ≈23,900 字符已超预算 |
| 超长时先删 `Handles`、不删 `Not for` | 同上（社区/企业实践汇总） |
| description 不得含尖括号 | `quick_validate.py` L80–92 |

## 3. 正文结构与写作

| 规则 | 证据 |
|---|---|
| 章节词汇（overview / when to use / prerequisites / workflow / sources / don't use） | `pattern-library.md` 词频表：21 / 18+14 / 14 / 9 / 9 / 5（n=91） |
| 每阶段要有验证点与失败恢复 | 生产仓库内部 skill `01-corpus/mcp-servers/mcp-servers/.claude/skills/testing/SKILL.md`（明确「证据 vs 替代品」）；`obra/superpowers/skills/verification-before-completion` |
| 红旗清单防跳步 | `obra/superpowers/skills/writing-skills/SKILL.md` 与 `references/bulletproofing.md`；`02-analysis/notes/02-skills-community-enterprise.md` D 节 12 条写法 |
| 禁令对「形状不对」类失败会反噬 | 同上：禁令组无用内容多于 recipe 组，甚至劣于无指引对照 |
| 不要复述模型已知常识 | `skill-creator/SKILL.md`（"The Context Window is a Public Good"）；官方 best-practices 文档 |
| 负向边界（Don't use）降低误触发 | 语料中 5 个手写 skill 有 `Don't use` 章节；社区模板 `Not for:` 强制要求 |

## 4. 渐进式披露与拆分

| 规则 | 证据 |
|---|---|
| 单文件 44%、仅 references 24% | `pattern-library.md` 布局原型（n=91） |
| references 必须被主文件显式引用 | 官方 `skill-creator` 与 `mcp-builder` 均在正文写「读 reference/xxx.md」；`02-analysis/notes/01-skills-core.md` C 节 |
| references/scripts/assets 三分工 | `skill-creator/SKILL.md`（示例结构）、`aws-apex-skills/docs/design/skill-design.md`（scripts 与 references 的边界） |
| 主文件建议 ≤300 行、>500 行必须拆 | APEX 硬门 ≤499 行；语料体量分布：6–15KB 31%、15–30KB 35% |

## 5. 测试与评测

| 规则 | 证据 |
|---|---|
| ≥5 正例 + ≥1 反例随技能版本化 | `01-corpus/mcp-servers/mcp-servers/AGENTS.md`（model-invoked skill 必须提交 `evals/evals.json`） |
| with/without 同回合对照 | `skill-creator/SKILL.md` 的 eval 流程（analyzer/comparator/grader、run_eval、viewer） |
| 逐字记录 agent 的借口 | `obra/superpowers/skills/writing-skills/references/testing-skills-with-subagents.md`；该技能自迭代 6 轮、挖出 10+ 条独特借口 |
| 描述优化用 60/40 训练-留出、每题 3 次 | `skill-creator/SKILL.md` description 优化环（20 条触发 eval） |
| 能脚本判分就不肉眼判 | `skill-creator/scripts/run_eval.py`、`evaluation.py`（严格字符串比对） |

## 6. 跨宿主

| 规则 | 证据 |
|---|---|
| 正文只命名动作、不命名工具 | `obra/superpowers/skills/writing-skills/SKILL.md`；其 `.claude-plugin`/`.codex-plugin`/`.cursor-plugin`/`.agents` 等 12 份清单共享一份 `skills/` |
| 宿主扩展字段集中在 hosts 文档 | 语料中 `disable-model-invocation` 13 次、`argument-hint` 6 次、`user-invocable` 2 次（均为宿主扩展，非标准） |
| 会话启动注入是硬门槛 | `02-analysis/notes/02-skills-community-enterprise.md` F 节（验收 gate：「Let's make a react todo list」必须自动触发 brainstorming） |

## 7. 治理（团队/多技能库）

| 规则 | 证据 |
|---|---|
| 规则常驻 `AGENTS.md`，流程放 skill | `01-corpus/mcp-servers/mcp-servers/AGENTS.md`（"This file holds the rules... Procedures belong in skills"） |
| 新 skill 必须同步更新索引表 | 同上（PR 增加 skill 必须同时加一行到 Skills index） |
| 元技能「读仓库不读记忆」 | `aws-apex-skills/skills/apex-new-skill`（读 `classes/*/class.yaml` 与生成器清单，规则变了元技能不会撒谎） |
| 生成物只能由生成器写、`--check` 守漂移 | `aws-apex-skills` 的 CI 检查（6 个 job） |
| 每次改动 bump 版本 | `aws-apex-skills` 治理规则（`metadata.version`） |

## 8. 用这份证据做什么

- 有人质疑某条规则时，指到对应文件与行号，而不是「经验上如此」。
- 规则升级时，先看证据是否变化（例如宿主改了 1024 上限，就改 `spec.md` 与校验脚本）。
- 新增规则必须能填进这张表；填不进去的，多半是个人偏好而非可迁移规律。
