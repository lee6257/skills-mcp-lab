# 语料地图：15 个可用仓库 + 5 个空目录 + 24 个未克隆

> 用途：给「读什么、先读谁」提供决策表。配套 `02-analysis/01-structure-findings.md`（量化发现）、`05-reports/pattern-library.md`（可写模式）、`05-reports/catalog-skills.md`（skill 级目录）。
>
> **统计口径**
> - 仓库只列 `01-corpus/` 下真实存在的目录；`真实文件数` 为脚本递归计数（`Get-ChildItem -Recurse -File`，不含 `.git` 内部文件）。
> - `SKILL.md` 数为同一次递归里 `SKILL.md` 的文件数，与 `02-analysis/raw/skills.json` 的 963 条交叉核对一致。
> - stars / license / 语言 / pushed_at 取自 `00-manifest/repo-meta.json`。该文件只覆盖 `00-manifest/repos.json` 的 30 个仓库，**来自 `00-manifest/repos-extra.json` 的 3 个已克隆仓库没有元数据**，表格中标为「未统计」，不用推算值填充。
> - `pushed_at` 全部落在 2026 年内（最新 2026-12-10，最旧 2026-04-13），差异见各行。
> - 质量评级只看可验证的事：**是否有测试、是否有 CI（`.github/workflows` 实点）、是否有成体系文档**，再叠加「是否官方/生产实现」。
>   - **A** = 官方/生产实现，有测试 + 有成体系文档；CI 作为加分项（`anthropics-skills`、`obra-superpowers` 均无 workflows 仍列 A，理由见第 8 节）
>   - **B** = 有测试 + 有 CI 之一，文档可读，但工程信号不齐（或缺文档、或代码量不足以支撑结论）
>   - **C** = 只有清单/文档，或纯脚手架，无测试无 CI

---

## 1. `skills/` —— 3 个仓库，76 + 15 个手写 skill

**一句话结论**：这一类是唯一值得逐字精读的语料，三个仓库分别代表「规范权威」「企业治理」「方法论」三种写法，且彼此几乎不重叠。

| 仓库 | stars | license | 语言 | 真实文件数 / SKILL.md | 一句话定位 | 学什么 | 评级 |
|---|---:|---|---|---|---:|---|---|
| `skills/anthropics-skills`（anthropics/skills） | 206,384 | NOASSERTION | Python | 469 / **20** | 官方 Agent Skills 参考实现：docx/pdf/pptx/xlsx 四条文档生产线 + skill-creator + mcp-builder + 创意类若干 | ① `01-corpus/skills/anthropics-skills/skills/skill-creator/scripts/quick_validate.py` 把「格式约束」变成可执行校验（白名单 6 个键、description ≤1024、name 正则、<500 行）；② 同一份 SKILL.md 如何同时承载「工具类范式」（路由表+gotchas+验证命令）与「创意类范式」（身份设定+反面默认值+两遍法） | **A** |
| `skills/aws-apex-skills`（aws-samples/sample-apex-skills） | 106 | MIT-0 | Python | 1,794 / **38** | 企业级 APEX 样板：EKS/ECS 的 Terraform、IaC、成本、安全评估，按 `skills/` 与 `devops-agent/` 双命名空间组织 | ① **负触发工程**：61% 的 description 写了 `Do NOT use / Skip / not for`，47% 引用用户原话，是全语料唯一的「边界写法」密集样本；② 元技能 `apex-new-skill` + 13 个 workflows + 425 个文档文件，演示「新建 skill 本身就是一段可执行程序」 | **A** |
| `skills/obra-superpowers` | 335,499 | MIT | Shell | 236 / **15** | 社区工作流方法论库：brainstorming / TDD / systematic-debugging / 代码评审 / 计划执行 | ① **极短 description 也能高触发**：中位仅 107 字符却 93% 含触发句（`Use when encountering any bug, test failure, or unexpected behavior`），是「压进一句话」的范本；② `writing-skills` 的元规则（写 skill = 给流程文档做 TDD、Match the Form to the Failure、Iron Law）——见 `02-analysis/notes/02-skills-community-enterprise.md` A 节 | **A** |

> 读 aws-apex 前必看：38 条 SKILL.md 里有 3 条是 `misc/evals/update-docs/files/eval-1|2/skills/` 下的**评测夹具**，另有 6 个名字在 `skills/` 与 `devops-agent/` 各存一份。**去重后是 29 个不同 skill**。

---

## 2. `awesome-lists/` —— 7 个目录，6 个可用

**一句话结论**：清单类仓库几乎只剩「索引价值」，唯一有写作价值的是 `vivy-yi` 的 8 个自维护 skill；`composio` 的价值是当**生成式基线**，不是范本。

| 仓库 | stars | license | 语言 | 真实文件数 / SKILL.md | 一句话定位 | 学什么 | 评级 |
|---|---:|---|---|---|---:|---|---|
| `awesome-lists/composio-awesome-claude-skills`（ComposioHQ） | 81,332 | NOASSERTION | Python | 1,142 / **864** | 1000+ skill 索引 + 832 条由同一生成器产出的 Rube MCP 自动化 skill + 镜像 13 个官方 skill | ① **生成式样本的完整画像**：767 条命中 `Automate {X} tasks via Rube MCP (Composio)` 模板、正文只有 175 种不同字数、98% 单文件、`requires.mcp: [rube]` 做领域依赖声明；② **反面清单**（不要这样写）：触发句 1%、用户原话 0%、负向边界 0% | **C** |
| `awesome-lists/punkpeye-awesome-mcp-servers` | 98,993 | MIT | —（纯 Markdown） | **0** / 0 | 最大的 MCP 服务器社区清单 | **未克隆，无可学内容** | — |
| `awesome-lists/travisvn-awesome-claude-skills` | 16,053 | NOASSERTION | —（纯 Markdown） | 3 / 0 | 老牌精选清单，按来源/领域双轴组织 | 唯一可借鉴的是**分类轴设计**（来源 × 领域），仓库本身极小（41 KB） | **C** |
| `awesome-lists/vivy-yi-awesome-skills` | 4 | MIT | Python | 56 / **8** | 341 个 agent skills 仓库全景清单 + 8 个「维护清单本身」的脚本化 skill | ① **手写 skill 嵌在清单仓库**里的自维护形态（`star-updater` / `link-doctor` / `metadata-enricher` / `trending-crawler`）；② description 100% 含触发句、100% 引用户原话——但 n=8，只能当线索不能当证据 | **B** |
| `awesome-lists/itgoyo-awesome-claude-code-skills` | 46 | NOASSERTION | —（纯 Markdown） | 2 / 0 | 按 star 排序的约 200 个生态仓库清单 | 热度基线（用来挑样本池），无写作价值 | **C** |
| `awesome-lists/wong2-awesome-mcp-servers` | 4,423 | MIT | —（纯 Markdown） | 6 / 0 | 最早的 MCP 清单之一，被官方 README 引用 | 清单结构的最简形态（如何只靠一个 README 组织 500+ 条目） | **C** |
| `awesome-lists/appcypher-awesome-mcp-servers` | 5,857 | NOASSERTION | —（纯 Markdown） | 3 / 0 | 带语言/标签字段的 MCP 清单 | 元数据字段设计（语言、标签、分类）；**注意该仓库已 archived（pushed 2026-05-06），不要引用其活跃度信息** | **C** |

---

## 3. `mcp-servers/` —— 6 个目录，5 个可用

**一句话结论**：MCP 实现层的全部证据来自这 5 个仓库，其中 `microsoft-mcp` 与 `mongodb-mcp-server` 是唯一有足够代码量支撑「工程实践」结论的两个。

| 仓库 | stars | license | 语言 | 真实文件数 / SKILL.md | 一句话定位 | 学什么 | 评级 |
|---|---:|---|---|---|---:|---|---|
| `mcp-servers/mcp-servers`（modelcontextprotocol/servers） | 92,697 | NOASSERTION | TypeScript | 505 / **11** | 官方参考服务器合集：filesystem / git / memory / sequential-thinking / everything / fetch + 11 个 repo 运维 skill | ① **工具命名基线**：44 个提取条目里可读的 27 个是 snake_case 动词开头（`read_file`、`list_directory_with_sizes`、`create_entities`）；② **全语料最高分的 description 群**：11 个 skill 中 91% 含触发句、91% 含 ≥2 个 when 条件（`board-ops` / `pr-flow` / `pre-push-gate` 见 `05-reports/pattern-library.md` 第 6 节） | **A** |
| `mcp-servers/microsoft-mcp`（microsoft/mcp） | 3,925 | MIT | C# | **7,145** / **7** | 微软官方 MCP 服务器集合：Azure.Mcp.Server + Fabric/OneLake 等 50+ 工具包，C# 命令树式架构 | ① **C# 命令树的工具面组织**：工具名是裸动词（`get`/`create`/`list`），靠命令组 `azmcp keyvault secret` 消歧——与 `snake_case + 服务前缀` 的规范要求完全不同；② **宿主感知型 skill 的唯一密集样本**：7 个 skill 全部带 `argument-hint`/`user-invocable`/`disable-model-invocation` 等 Claude Code 专有字段 | **A** |
| `mcp-servers/mongodb-mcp-server`（mongodb-js） | 未统计 | 未统计 | TypeScript | 823 / **1** | MongoDB 官方 MCP，monorepo 拆成 core / tools-mongodb / tools-atlas / tools-atlas-local / metrics 等 10+ 包 | ① **第二种命名制**：`static toolName = "create-index"`（kebab-case）+ `atlas-` 前缀（`atlas-list-projects`）；② **最完整的测试分层**：unit / integration / accuracy / eval / harness-tester 五套测试目录 + 23 个 workflows | **A** |
| `mcp-servers/cloudflare-mcp`（cloudflare/mcp-server-cloudflare） | 4,523 | Apache-2.0 | TypeScript | 468 / 0 | 远程 MCP（SSE / Streamable HTTP）+ Cloudflare Workers 部署 | ① **远程传输与 Workers 托管形态**（本语料唯一的远程 MCP 样本）；② **反面教材**：236 个代码文件 / 303,743 行只配 518 字符 README，无 docs 目录 | **B** |
| `mcp-servers/stripe-agent-toolkit`（stripe/agent-toolkit） | 未统计 | 未统计 | JavaScript | 363 / **77** | Stripe 的 MCP + 工具集抽象；77 个 SKILL.md 是工具包文档形态 | ① **「一个工具集 = 一个 skill 目录」的规模化形态**；② 金融级工具的权限与错误处理约定（代码量小，18 个文件 / 2,730 行，重点看文档组织） | **B** |
| `mcp-servers/cyanheads-obsidian-mcp`（cyanheads/obsidian-mcp-server） | 未统计 | 未统计 | — | **0** / 0 | 社区文档标杆（cyanheads 系列） | **未克隆，无可学内容** | — |

---

## 4. `mcp-tooling/` —— 3 个目录，1 个可用

**一句话结论**：这一分类基本失败（官方 TS/Python SDK 与 mcp-use 全缺），只剩一个官方脚手架可作结构基线。

| 仓库 | stars | license | 语言 | 真实文件数 / SKILL.md | 一句话定位 | 学什么 | 评级 |
|---|---:|---|---|---|---:|---|---|
| `mcp-tooling/mcp-create-typescript-server`（modelcontextprotocol/create-typescript-server） | 未统计 | 未统计 | TypeScript | 17 / 0 | 官方 TS 脚手架（`npm create mcp-server`） | 最小可运行 MCP 服务器的目录/构建/发布约定；代码只有 1 个文件 / 203 行，配合 `@modelcontextprotocol/sdk@0.6.0` 与 `bin: create-mcp-server` 看分发形态 | **C** |
| `mcp-tooling/mcp-python-sdk`（modelcontextprotocol/python-sdk） | 25,110 | MIT | Python | **0** / 0 | 官方 Python SDK（装饰器式工具注册） | **未克隆**——这是本语料最关键的缺口之一：装饰器 → schema 的自动生成无法实证 | — |
| `mcp-tooling/mcp-use`（mcp-use/mcp-use） | 未统计 | 未统计 | Python | **0** / 0 | MCP 客户端/框架层 | **未克隆，无可学内容** | — |

---

## 5. `protocol/` —— 1 个目录，0 个可用

| 仓库 | stars | license | 语言 | 真实文件数 / SKILL.md | 一句话定位 | 学什么 | 评级 |
|---|---:|---|---|---|---:|---|---|
| `protocol/mcp-spec`（modelcontextprotocol/modelcontextprotocol） | 9,877 | NOASSERTION | TypeScript | **0** / 0 | MCP 协议规范 + schema | **未克隆**——整条 protocol 分类为空，凡涉及协议语义的表述目前只能回溯 `anthropics-skills` 的 `mcp-builder` 文档原文 | — |

---

## 6. 未克隆成功（网络原因）

44 个候选仓库里，**24 个没有落到磁盘**，处置分布是：18 个在 `00-manifest/clone-log/rescue-status.txt` 有显式 `FAIL` 记录、3 个只在 `00-manifest/clone-log/extra-2.json` 有 `FAIL` 记录、3 个完全没有任何克隆记录（第一批分片日志除 `shard-2.json` 外未保留）。另有 5 个只剩空目录，已在各分类表内标为 `0`。

失败原因统一是网络，不是仓库问题：`Failed to connect to github.com port 443 after ~21000 ms`、`Recv failure: Connection was reset`、`RPC failed; curl 28 Operation too slow (Less than 1000 bytes/sec ... last 90 seconds)`。重试过程见 `rescue-status.txt` 的 `round 1: network down` → `round 2: network UP, cloning 28 repos`，救回 4 个（`cloudflare-mcp`、`mcp-create-typescript-server`、`mongodb-mcp-server`、`stripe-agent-toolkit`）。

**空目录要特别当心**：5 个空目录（`punkpeye-awesome-mcp-servers`、`cyanheads-obsidian-mcp`、`mcp-python-sdk`、`mcp-use`、`mcp-spec`）仍留在磁盘上，目录树里看起来「已收录」，但文件数为 0。任何按目录名统计语料覆盖面或按名称做「已读清单」的做法，都必须先核文件数。

### 6.1 有 FAIL 记录（18）

| 仓库 | stars | 分片 | 失败信息 |
|---|---:|---|---|
| `anthropics/claude-code` | 158,695 | rescue | `curl 28 Operation too slow`（39.6 MB 大仓库） |
| `upstash/context7` | 66,177 | shard-2 / rescue | 443 超时 |
| `microsoft/playwright-mcp` | 40,836 | rescue | 443 超时 |
| `github/github-mcp-server` | 35,104 | rescue | `Connection was reset` |
| `oraios/serena` | 32,088 | rescue | 443 超时 |
| `jlowin/fastmcp`（PrefectHQ/fastmcp） | 28,925 | rescue | 443 超时 |
| `modelcontextprotocol/typescript-sdk` | 13,894 | rescue | 443 超时 |
| `modelcontextprotocol/inspector` | 11,459 | rescue | 443 超时 |
| `awslabs/mcp` | 10,014 | rescue | 443 超时 |
| `modelcontextprotocol/registry` | 7,547 | shard-2 / rescue | 443 超时 |
| `executeautomation/mcp-playwright` | 5,686 | rescue | 443 超时 |
| `supabase-community/supabase-mcp` | 3,045 | rescue | 443 超时 |
| `modelcontextprotocol/quickstart-resources` | 1,253 | rescue | 443 超时 |
| `K-Dense-AI/claude-skills-mcp` | 411 | rescue | 443 超时 |
| `cyanheads/git-mcp-server` | 246 | shard-2 / rescue | 443 超时 |
| `github/awesome-copilot` | 未统计 | rescue | `Connection was reset` |
| `wshobson/agents` | 未统计 | extra-2 / rescue | 443 超时 |
| `obra/superpowers-skills` | 未统计 | extra-2 / rescue | `Connection was reset` |

### 6.2 只有 `extra-2.json` 失败记录（3）

| 仓库 | 分类 | 失败信息 |
|---|---|---|
| `VoltAgent/awesome-agent-skills` | awesome-lists | 443 超时（`extra-2.json` 记为 fail） |
| `modelcontextprotocol/create-python-server` | mcp-tooling | 443 超时（TS 版已成功克隆，Python 版失败） |
| `modelcontextprotocol/example-remote-server` | mcp-tooling | 443 超时 |

### 6.3 完全没有任何克隆记录（3）

| 仓库 | 分类 | 备注 |
|---|---|---|
| `contains-studio/agents` | skills | `repos-extra.json` 候选，无任何日志 |
| `anthropics/claude-plugins-official` | skills | 同上 |
| `smithery-ai/cli` | mcp-tooling | 同上 |

---

## 7. 已有语料里还有四个「隐性缺口」

1. **`microsoft-mcp` 一个仓库占全部语料文件的 54.8%**（7,145 / 13,032）。任何「按文件数加权」的全语料统计都会被它主导，本报告与 `02-analysis/01-structure-findings.md` 因此一律按仓库分组、不按文件加权。
2. **3 个已克隆仓库没有元数据**：`mongodb-mcp-server`、`stripe-agent-toolkit`、`mcp-create-typescript-server` 来自 `repos-extra.json`，未被 `00-manifest/repo-meta.json` 覆盖，因此 stars/license/语言一律「未统计」。`04-scripts/fetch-repo-meta.ps1` 可直接补抓。
3. **只有一个时间快照**：`pushed_at` 分布在 2026-04-13 至 2026-12-10（跨度 8 个月），但没有历史版本，因此**无法**做「成熟度 → 质量」或「star 增长 → 写法变化」的时序结论；本报告所有结论都是某一时点的截面。
4. **跨仓库同名 skill 有 13 个**（composio 顶层镜像了 anthropics 的 `docx`/`pdf`/`pptx`/`xlsx`/`mcp-builder`/`skill-creator` 等）。按名称去重会把它们合并成一个，从而**低估官方样本的实际权重**；本文的 tier 统计按记录数（含镜像）计，读的时候请记住这一点。

---

## 8. 评级证据：15 个可用仓库的 A/B/C 判定依据

评级不是印象分，下表是每一条 A/B/C 的可核对证据（测试与 docs 数取自 `02-analysis/raw/mcp.json`；CI 为本文实点 `.github/workflows` 的文件数；纯清单仓库不进 `mcp.json`，标「—」）。

| 仓库 | 有测试 | workflows | docs 文件 | 官方 / 生产 | 评级理由 |
|---|:--:|---:|---:|---|---|
| `skills/anthropics-skills` | ✓ | 0 | 0（另含 20 个 SKILL.md + 校验/打包脚本） | 官方 | A：格式权威 + 可执行校验器 |
| `skills/aws-apex-skills` | ✓ | 13 | 425 | 官方样板 | A：治理机制（元技能 + 闸门）最完整 |
| `skills/obra-superpowers` | ✓ | 0 | 31 | 社区 | A：无 CI，但方法论密度最高，是唯一「怎么写 + 怎么测」的闭环样本 |
| `mcp-servers/mcp-servers` | ✓ | 12 | 12 | 官方 | A：工具命名基线 + 最高分 description 群 |
| `mcp-servers/microsoft-mcp` | ✓ | 17 | 31 | 官方 | A：C# 命令树 + 宿主字段密集样本 |
| `mcp-servers/mongodb-mcp-server` | ✓ | 23 | 0（README 114 KB 自承文档） | 官方 | A：测试分层最全 |
| `mcp-servers/cloudflare-mcp` | ✓ | 4 | 0 | 生产 | B：代码量大但文档近乎缺失（README 518 字符） |
| `mcp-servers/stripe-agent-toolkit` | ✓ | 3 | 0 | 生产 | B：代码量小（2,730 LOC），价值在文档组织 |
| `awesome-lists/vivy-yi-awesome-skills` | ✗ | 0 | 0 | 社区 | B：手写 skill 有可学形态，但工程信号几乎为零 |
| `awesome-lists/composio-awesome-claude-skills` | ✗ | 1 | 0 | 聚合 | C：只能当生成式基线 |
| `mcp-tooling/mcp-create-typescript-server` | ✗ | 0 | 0 | 官方脚手架 | C：17 个文件，仅作结构基线 |
| `awesome-lists/travisvn-awesome-claude-skills` | — | 0 | — | 索引 | C |
| `awesome-lists/itgoyo-awesome-claude-code-skills` | — | 0 | — | 索引 | C |
| `awesome-lists/wong2-awesome-mcp-servers` | — | 0 | — | 索引 | C |
| `awesome-lists/appcypher-awesome-mcp-servers` | — | 0 | — | 索引（已归档） | C |

> 唯一破格的一行是 `obra-superpowers`：CI 为 0 却给 A，理由是它提供的是**方法论**而非工程实现，且 `writing-skills` 的评估闭环（见 `02-analysis/notes/02-skills-community-enterprise.md` C 节）在整份语料里无法替代。

---

## 9. 按学习目标反查仓库

| 你手上的问题 | 去读 | 具体位置 |
|---|---|---|
| 我的 skill 不被触发 | `01-corpus/mcp-servers/mcp-servers` | 11 个 `SKILL.md` 的 description（91% 含触发句） |
| 我不知道该写 skill 还是 MCP | `03-skills/skill-mcp-architect`，配 `02-analysis/notes/03-mcp-authoring.md` A 节 | 决策矩阵与两层模式 |
| 我要做企业级 skill 治理（分类/闸门/一致性） | `01-corpus/skills/aws-apex-skills` | `apex-new-skill`、负触发段、13 个 workflows |
| 我要写 MCP 工具契约与命名 | `01-corpus/mcp-servers/microsoft-mcp` + `01-corpus/mcp-servers/mongodb-mcp-server` | `tools/*/src/Commands/`、`static toolName` |
| 我要验证 skill 到底有没有用 | `01-corpus/skills/obra-superpowers` | `writing-skills`、`test-driven-development` |
| 我要仿写 description | `05-reports/pattern-library.md` 第 6 节 | 12 条高分原文 |
| 我要批量生成 skill（并知道代价） | `01-corpus/awesome-lists/composio-awesome-claude-skills` | 模板体 `<X>-automation`、`composio-skills/.claude-plugin/marketplace.json` |
| 我要做远程 / 托管型 MCP | `01-corpus/mcp-servers/cloudflare-mcp` | Workers 部署形态（注意其文档极薄） |

---

## 10. 若只读 5 个仓库：读哪 5 个、按什么顺序

选择标准：**每一个解决一个前面解决不了的问题**，并且尽量互不重叠（composio 不占名额，它只作反面对照）。

> 下表「具体读什么」列的路径，以该行第 2 列给出的仓库目录为根（即 `01-corpus/<category>/<repo>/`）。

| 顺序 | 仓库 | 为什么在这个位置 | 用时 | 具体读什么 |
|---:|---|---|---|---|
| 1 | `01-corpus/skills/anthropics-skills` | 先立「什么算合法」。这是唯一带**可执行校验器**的语料，先读它，后面所有写法判断才有边界 | 1.5 h | `skill-creator/SKILL.md`（正文骨架 + 渐进式披露三级加载）→ `skill-creator/scripts/quick_validate.py`（6 个键的白名单、1024 上限、name 正则）→ `skills/docx/SKILL.md`（工具类范式）与 `skills/canvas-design/SKILL.md`（创意类范式） |
| 2 | `01-corpus/mcp-servers/mcp-servers` | 再学「怎么让 skill 被触发」。11 个 skill 的 description 是全语料最高分（91% 触发句 + 91% ≥2 个 when 条件），且同时提供工具命名基线 | 1 h | 11 个 `SKILL.md` 的 frontmatter（只读 description）→ `board-ops` / `pr-flow` / `pre-push-gate` 三个正文（手艺型流程）→ `server-filesystem` 的工具注册（naming 基线） |
| 3 | `01-corpus/skills/aws-apex-skills` | 然后学「怎么写边界」。负触发是手写群体里最稀缺的信号，只有这里有密集样本（61%） | 1 h | 先读 `skills/apex/SKILL.md`（路由器的写法）→ 再抽 3 个 `eks-*` 的 description（只看负触发段）→ `apex-new-skill/SKILL.md`（元技能） |
| 4 | `01-corpus/mcp-servers/microsoft-mcp` | 接着看「宿主和工具面怎么组织」。唯一的 C# 命令树样本 + 唯一 7/7 带宿主扩展字段的样本 | 1.5 h | `servers/Azure.Mcp.Server/` 的命令树结构 → `Azure.Mcp.Tools.KeyVault/src/Commands/` 的命令类（`Name = "get"`）→ 7 个 skill 的 frontmatter（`argument-hint` / `user-invocable` 用法） |
| 5 | `01-corpus/skills/obra-superpowers` | 最后学「怎么验证」。前 4 个教怎么写，这个教怎么测——`writing-skills` 与 `test-driven-development` 是闭环方法论 | 1 h | `writing-skills/SKILL.md` → `test-driven-development/SKILL.md` → `brainstorming/SKILL.md`（流程型 skill 的组织解剖），配合 `02-analysis/notes/02-skills-community-enterprise.md` C 节（用 subagent 测 skill） |

**读完这 5 个之后的补读顺序（按缺口优先级）**：
1. `01-corpus/mcp-servers/mongodb-mcp-server` —— 测试分层（unit/integration/accuracy/eval 五套）与 kebab-case 命名制，是第 4 个仓库的对照组；
2. `01-corpus/awesome-lists/vivy-yi-awesome-skills` —— 8 个「自维护仓库」的 skill，看 skill 怎么反过来操作自己的语料库；
3. `01-corpus/awesome-lists/composio-awesome-claude-skills` —— **只读 3 个**（`artifacts-builder` 看镜像质量、`-21risk-automation` 看模板、`composio-skills/.claude-plugin/marketplace.json` 看 864 条如何被清单化），用来建立「生成式内容长什么样」的直觉，不要当范本。

**不建议花时间**：`travisvn` / `itgoyo` / `wong2` / `appcypher` 四个纯清单仓库（合计 14 个文件、0 个 SKILL.md），以及 `mcp-create-typescript-server`（17 个文件，只看一眼目录结构即可）。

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
