# 执行摘要：963 个 SKILL.md 与 11 个 MCP 仓库告诉我们什么

> 两页决策摘要。完整证据链：`02-analysis/01-structure-findings.md`（量化发现）、`02-analysis/02-corpus-map.md`（仓库地图与阅读顺序）、`05-reports/pattern-library.md`（可复用的写作模式）。
> 本文每条结论都带数字与出处；标注「未统计」的地方就是没测，不做推测。

---

## 1. 我们收集了什么

| 项目 | 数字 | 备注 |
|---|---:|---|
| 候选仓库（声明清单） | 44 | `00-manifest/repos.json` 30 + `repos-extra.json` 14 |
| **实际可用仓库** | **15** | 有真实文件；另有 5 个空目录、24 个未克隆（网络原因） |
| 语料文件总数 | 13,032 | 不含 `.git`；其中 `microsoft-mcp` 一家占 54.8% |
| **SKILL.md** | **963** | 来自 7 个仓库，去重后 942 个唯一 skill 名 |
| └ 手写（A 官方/企业 + B 社区精选） | 91 | A 76（4 仓库）+ B 15（obra-superpowers） |
| └ 批量生成（composio Rube 模板） | 872 | 832 条由同一生成器产出；composio 的 864 条中 767 条命中同一 description 模板 |
| MCP 仓库指标样本 | 11 | `02-analysis/raw/mcp.json`，语言 ts 4 / py 4 / js 2 / cs 1 |
| 深度笔记 | 3 篇／约 140 KB | `02-analysis/notes/01-skills-core.md`、`02-skills-community-enterprise.md`、`03-mcp-authoring.md` |
| 已产出技能包 | 4 个／28 个文件 | `03-skills/` 下 4 个 SKILL.md + 24 个 references/templates/scripts 支撑文件 |

---

## 2. 我们发现了什么：5 条与常见说法不同的结论

### ① 「SKILL.md 要短」是场景结论，不是规范要求

手写 skill 的正文中位是 **14,931 字符**（n=91），其中 35% 落在 15–30 KB、14% 超过 30 KB，最大 `claude-api` 达 114,424 字符。但拆开看，**官方参考库（anthropics，n=20）中位只有 7,818**，企业样板（aws-apex，n=38）是 19,943——「很长」是企业 Terraform/IaC 样板贡献的，不是官方风格。

规范里唯一的**硬**约束是 description ≤1024 字符（`01-corpus/skills/anthropics-skills/skills/skill-creator/scripts/quick_validate.py`），正文只有「<500 lines ideal」的软建议。语料里 description 顶到 ≥900 字符的占 A 层 33%，唯一越限样本就是官方自己的 `claude-api`（1,068）。
→ 出处：`02-analysis/01-structure-findings.md` 1.1 与 2.1–2.2；`02-analysis/notes/01-skills-core.md` A4。

### ② 加 `references/` 目录不会让主文件变短，反而更长

A 层里**有** references 的 37 个 skill，主文件中位 19,990；**没有**的 39 个只有 9,138（2.2 倍）。真正减负的是 `scripts/`——它可执行而不进上下文：`docx` 全文只有 6,617 字符 / 92 行，因为重活压在脚本里。反例也清楚：体量最大的两个 SKILL.md（`claude-api` 114,424 字符 / 113 张表、`add-azure-mcp-tools` 95,728 字符 / 38 张表）**都没有 references 目录**，它们选择把 API 参考表内联 + 用 28 个 H2 做跳读索引。
→ 出处：同上 2.3。

### ③ description 的触发力来自结构，不来自长度

107 字符的 description（obra-superpowers 中位）能达到 93% 的触发句覆盖；96 字符的模板 description（composio 中位）只有 1%。真正的分水岭是三个语义信号：

| 信号 | 手写（n=91） | 生成（n=872） |
|---|---:|---:|
| 含触发句（`Use when` / `Triggers`） | **69%** | 1.6% |
| 引用用户原话 | **24%** | 1.0% |
| 写负向边界（`Do NOT use` / `Skip`） | **31%** | 0% |

负向边界尤其稀缺：963 条里只有 28 条写了「什么时候不要用」，其中 23 条来自 `aws-apex-skills` 一家。**能被误触发的团队才会写否定句**，这也正是企业样板最大的可迁移资产。
→ 出处：同上 1.2–1.3。

### ④ 官方字段白名单与真实宿主实践已经分叉

官方校验器只允许 6 个 frontmatter 键（`name` / `description` / `license` / `allowed-tools` / `metadata` / `compatibility`）。但官方/企业样本里 **22%（17/76）** 用了白名单外的字段：`disable-model-invocation` 13 次、`argument-hint` 6 次、`user-invocable` 2 次（有重叠），全部来自 Claude Code 生态的 `mcp-servers`（11 个 skill）与 `microsoft-mcp`（6 个）；而 anthropics 官方参考库 20 个样本里这些字段出现 **0 次**。

反方向同样成立：聚合层的 `requires`（832 条，值恒为 `mcp: [rube]`）和 `category`（10 条）**不在白名单内**，直接跑官方校验器会 842 条全 FAIL。跨宿主分发时，这些字段必须外置到清单文件（如 `.claude-plugin/marketplace.json`），不能塞进 SKILL.md。
→ 出处：同上 3.2–3.3；`02-analysis/notes/01-skills-core.md` A1、A7。

### ⑤ 「MCP 工具名要 snake_case + 服务前缀」在真实官方仓库里只兑现一半

人工抽样 3 个仓库，出现 3 种并存的命名制：

| 仓库 | 命名制 | 样本 | 服务前缀 |
|---|---|---|---|
| `mcp-servers`（官方参考服务器） | snake_case | `read_file`、`list_directory`、`search_nodes` | **无** |
| `mongodb-mcp-server`（官方） | **kebab-case** | `create-index`、`atlas-list-projects` | 有（`atlas-`） |
| `microsoft-mcp`（Azure，C#） | **裸动词** | `get`、`create`、`list`（靠命令组 `azmcp keyvault secret` 消歧） | 无 |

唯一一致项是「动词开头」。同时，工具名的自动化提取几乎全面失败：11 个仓库只有 1 个能提取，提取到的 44 条里 17 条是 `GitTools.STATUS.value` 这类枚举残渣；C# 仓库自动识别 2 个工具，而同一仓库 `Name = "..."` 属性命中 830 处——**漏了 99% 以上**。任何「工具数量分布」类结论目前都不可用。
→ 出处：同上 4.4。

> **附带一条数据口径教训**：`mcp-summary.json` 报告「CI 覆盖率 0%」（11 个仓库全无 CI），实际核对 `.github/workflows/` 后是 **7/11（64%）**有 CI（microsoft-mcp 17 个 workflow、mongodb 23 个、mcp-servers 12 个…）。凡「生态里 X% 的仓库没有 CI / 测试」类结论，先核对探测器口径再引用。

---

## 3. 这些结论如何变成可用的技能包

`03-skills/` 下的 4 个包把上面的发现固化成可执行流程：

| 包 | 一句话作用 | 承接哪条发现 |
|---|---|---|
| `03-skills/skill-mcp-architect` | 决定「这项能力该写成 Skill、写成 MCP 服务器，还是写成 skill 编排 MCP 的两层架构」，附决策矩阵与两层模式 | ①②⑤：命名制与体量的分叉，本质是「能力放哪一层」的问题 |
| `03-skills/skill-authoring` | 产出或重构一个 SKILL.md：description 触发设计、正文骨架、渐进式披露、目录布局；自带 `03-skills/skill-authoring/scripts/validate_skill.mjs` 与 `03-skills/skill-authoring/scripts/scaffold_skill.mjs` | ①②③④：长度基线、references vs scripts 的取舍、三件套信号、白名单字段 |
| `03-skills/mcp-authoring` | 设计、实现、评审 MCP 服务器：primitive 选择、工具契约、token 经济性、测试三层，5 篇 references + 2 套语言模板 | ⑤：工具命名制与 schema 契约的实证 |
| `03-skills/skill-mcp-review` | 对已有 skill / MCP 服务器做 30 秒分诊 + 评分表打分 + 输出可执行返工清单（含严重度分级） | ③④⑤：把「该不该改、先改哪」变成打分而不是感觉 |

---

## 4. 使用路径

**第一次（约 30 分钟）：只做选型，不要动笔。**
读本摘要 → 打开 `03-skills/skill-mcp-architect/SKILL.md` → 用其中的决策矩阵把手上需求判成「Skill / MCP / 两层」。判断错的代价最大：把流程知识写成 MCP 服务器，或把需要外部系统的能力硬写成 SKILL.md，后面的工作全废。

**第二次（约半天）：按选型结果进对应的写作包。**
- 选 Skill → `03-skills/skill-authoring/SKILL.md`：从 `03-skills/skill-authoring/assets/templates/` 挑骨架（minimal / workflow / reference / tooling / review）→ 写 description（照 `03-skills/skill-authoring/references/description.md` 的三件套）→ 跑 `03-skills/skill-authoring/scripts/validate_skill.mjs`。
- 选 MCP → `03-skills/mcp-authoring/SKILL.md`：先定工具契约（`03-skills/mcp-authoring/references/tool-contract.md`），再照 `03-skills/mcp-authoring/assets/templates/` 起 TS 或 Python 骨架。

**第三次（约 1 小时，交付前必做）：自审一次。**
进 `03-skills/skill-mcp-review/SKILL.md`，按 `03-skills/skill-mcp-review/references/severity.md` 打分并拿到返工清单。同时用密度基线做交叉检查：手写 skill 的典型值是 **H2 约 8 个、表格约 15 张、列表项约 36 个**（`02-analysis/01-structure-findings.md` 2.6），低于基线往往意味着缺「验证/边界」章节。

**要仿写 description 时**：直接看 `05-reports/pattern-library.md` 第 6 节的高分原文（`board-ops`、`pr-flow`、`eks-cost-intelligence` 等 12 条，含正反例），不要从零造句。

---

## 5. 已知缺口

**语料缺口（网络原因，非仓库问题）**：44 个候选只拿到 15 个，缺失清单与失败信息见 `02-analysis/02-corpus-map.md` 第 6 节与 `00-manifest/clone-log/rescue-status.txt`。对结论影响最大的 4 个：

| 缺失仓库 | 影响 |
|---|---|
| `modelcontextprotocol/modelcontextprotocol`（MCP 协议规范） | 协议语义只能用 `mcp-builder` 文档二手转述 |
| `anthropics/claude-code` | 宿主如何触发/消费 skill 无官方一手依据 |
| `modelcontextprotocol/python-sdk` / `typescript-sdk` | 装饰器式注册与 schema 自动生成无实证 |
| `punkpeye/awesome-mcp-servers` | MCP 生态覆盖面统计失真 |

**指标缺口**：`hasCI`（自动探测全假阴性）、`toolCount` / `toolNames`（只覆盖 1/11 仓库且 39% 是残渣）、`skills-summary.json` 的 `descriptionChars`（A 层多行 YAML 只取首行，中位被低估 27%，379 → 修正 523）——这三项已在 `02-analysis/01-structure-findings.md` 0.4 列出修正值，引用旧汇总表时请注意。另因 3 个已克隆仓库（`mongodb-mcp-server`、`stripe-agent-toolkit`、`mcp-create-typescript-server`）无 stars/license 元数据，**未做**「流行度 × 质量」相关分析，标为未统计，不用估计值填。

**还需人工验证的结论**：
1. **工具命名制**只抽样了 3 个仓库，不足以支撑「生态主流是什么」；建议再抽 5 个。
2. **「触发句 ↔ 实际触发率」只是相关，不是因果**。语料里没有任何触发率 A/B 数据，`obra` 的 107 字符高覆盖是相关性证据，不是证明。
3. **`vivy-yi` 的 8 条手写样本**（100% 触发句、100% 用户原话）样本量太小，只能当线索，不能进结论。

---

---

## 附：口径补记（报告生成之后的变化）

本报告的统计主体是 **963 个 SKILL.md 的分析快照**（`02-analysis/raw/skills.json` 首次全量运行时的结果）。
报告完成后，网络恢复又补入 2 个仓库，新增 **78 个 SKILL.md**：

| 仓库 | 新增 SKILL.md | 归类 |
|---|---:|---|
| `stripe/agent-toolkit` | 77 | `D-late-arrival`（不参与 A/B/C 分层统计） |
| `mongodb-js/mongodb-mcp-server` | 1 | `D-late-arrival` |

因此：

- **A/B/C 三层的所有数字（76 / 15 / 872，以及各层中位数、覆盖率）仍然有效**——快照之后到达的内容被隔离在新分层里，不会篡改原文结论。
- 当前语料实际为 **1,041 个 SKILL.md**；`skills-summary.json`、`pattern-library.md`、`catalog-skills.md` 已按 1,041 重新生成（`catalog-skills.md` 新增 `D-late-arrival` 一节）。
- 若要连这批一起重算分层统计：把 `04-scripts/analyze-skills.mjs` 中 `D-late-arrival` 的两个仓库加入 `REPO_TIER`，再依次重跑 `analyze-skills.mjs`、`analyze-patterns.mjs`、`build-catalog.mjs`。

### 更正（分析器修复后）

`04-scripts/analyze-mcp.mjs` 的 `hasCI` 原用正斜杠匹配 `.github/workflows`，在 Windows 反斜杠路径下**全判 false**（上文所记的 0/11 即由此产生；人工核对曾得 7/11）。已修正为 `/[\\/]\.github[\\/]workflows[\\/]/` 并重跑：

| 指标 | 修复后（11 个有效仓库） |
|---|---|
| 有 CI | **9/11（82%）** |
| 无 CI | 2 个：`anthropics-skills`、`obra-superpowers`（与语料地图第 8 节一致） |
| 有测试 | 8/11 |
| 有 Dockerfile | 4/11 |
| 有 `examples/` | 4/11 |

因此上文「自动探测全假阴性」应读作**已修复的探测缺陷**；结论不变的部分是：**不要用单一自动信号给仓库定级**，需人工复核（这也是 `02-corpus-map.md` 评级同时列出「测试 / workflows / docs」三个**实点**的原因）。
