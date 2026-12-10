# 结构发现报告：963 个 SKILL.md + 11 个 MCP 仓库的量化画像

> 数据来源：`02-analysis/raw/skills.json`（963 条）、`skills-summary.json`、`patterns.json`、`mcp.json`、`mcp-summary.json`；仓库元数据来自 `00-manifest/repo-meta.json`。
> 本文所有数字均由 `node` 脚本对上述文件与 `01-corpus/` 下真实文件重新聚合得出；与既有汇总不一致处已逐条标注（见 0.4）。
> 配套阅读：`05-reports/pattern-library.md`（可读版模式库）、`02-analysis/02-corpus-map.md`（仓库地图）、`05-reports/executive-summary.md`（决策摘要）。

**一句话结论**：这份语料里真正决定 skill 质量的不是长度，而是「description 是否承担了触发决策」——手写的 91 条中有 69% 写了触发句、24% 引用了用户原话、31% 写了负向边界，而 872 条批量生成的内容这三项分别是 1.6%、1.0%、0%。

---

## 0. 方法与口径

### 0.1 语料规模

| 项目 | 数量 | 口径 / 出处 |
|---|---:|---|
| 候选仓库（清单声明） | 44 | `00-manifest/repos.json` 30 + `00-manifest/repos-extra.json` 14 |
| 实际落到 `01-corpus/` 且有文件的仓库 | **15** | 脚本递归统计目录内真实文件数 |
| 有文件的仓库占候选比 | 34% | 15 / 44 |
| 语料文件总数 | 13,032 | 15 个仓库可见文件合计（不含 `.git`） |
| 其中 `microsoft-mcp` 占比 | 54.8% | 7,145 / 13,032（单仓库主导） |
| SKILL.md 总数 | **963** | `02-analysis/raw/skills-summary.json` 的 `skillCount` |
| 含 skill 的仓库数 | 7 | 同上 `reposWithSkills` |
| 唯一 skill 名 | 942 | 963 条去重（21 条重复，见 0.3） |

分层（tier 由 `04-scripts/analyze-skills.mjs` 按仓库来源标注）：

| tier | 含义 | skill 数 | 仓库构成 |
|---|---|---:|---|
| A-official | 官方 / 企业样板 | 76 | anthropics-skills 20、aws-apex-skills 38、mcp-servers 11、microsoft-mcp 7 |
| B-curated-community | 社区精选 | 15 | obra-superpowers 15 |
| C-aggregator | 聚合 / 生成 | 872 | composio-awesome-claude-skills 864、vivy-yi-awesome-skills 8 |
| 合计 | | 963 | 7 个仓库 |

> **口径提醒（重要）**：`C-aggregator` ≠ 「生成的」。composio 的 864 条里 832 条是模板产出，但 vivy-yi 的 8 条是**手写**的维护型 skill（description 中位 398 字符、100% 含触发句）。分层是按仓库来源贴的标签，本文凡涉及「生成 vs 手写」的对比，一律以**具体仓库**或「A+B=91 条手写」为准，不直接拿 tier 当生成/手写的代理变量。

### 0.2 如何清洗

1. **聚合仓库 872 条单独统计**：composio 的 864 条中，832 条位于 `composio-skills/` 子目录下、带 `requires.mcp: [rube]`，正文由同一生成器产出（正文只有 175 种不同字数，767 条 description 命中 `Automate {X} tasks via Rube MCP (Composio)` 模板）。这 872 条只用于「生成式样本」对照，不进入手写统计。
2. **去重**：963 → 942 个唯一名。21 条重复全部来自 `aws-apex-skills`：(a) `misc/evals/update-docs/files/eval-1|2/skills/` 下 3 条**评测夹具**（`eks-discovery`、`eks-recon`、`rds-best-practices`）；(b) `skills/` 与 `devops-agent/` 两个命名空间各存一份的 6 个同名 skill（`eks-recon` ×3、`eks-cost-intelligence` ×2 等）。该仓库 38 条记录去掉夹具与双份后是 **29 个不同 skill**。
3. **镜像重复**：composio 顶层复制了 anthropics 官方 13 个同名 skill（`docx`/`pdf`/`pptx`/`xlsx`/`mcp-builder`/`skill-creator`/`webapp-testing`/`canvas-design`/`brand-guidelines`/`theme-factory`/`internal-comms`/`slack-gif-creator`/`template-skill`），统计「官方 skill 特征」时只计 anthropics 原件。
4. **stub 复核**：`isStub` 标记的 5 条全部有解释——`template-skill` 出现 2 次（官方占位模板，正文 27 字符），另 3 条就是上述 aws 评测夹具（正文 53–82 字符）。**语料里没有一条「作者偷懒的半成品」**。

### 0.3 失败 / 空仓库（必须诚实列出）

`01-corpus/` 下有 5 个仓库目录**真实文件数为 0**（脚本 `Get-ChildItem -Recurse -File` 实测）：

| 空目录 | 归属 category | 后果 |
|---|---|---|
| `01-corpus/awesome-lists/punkpeye-awesome-mcp-servers` | awesome-lists | **丢了最大的 MCP 服务器社区清单**（98,993 stars），MCP 生态覆盖面结论失真 |
| `01-corpus/mcp-servers/cyanheads-obsidian-mcp` | mcp-servers | 少一个社区文档标杆样本 |
| `01-corpus/mcp-tooling/mcp-python-sdk` | mcp-tooling | **丢了官方 Python SDK**（25,110 stars），装饰器式工具注册无法实证 |
| `01-corpus/mcp-tooling/mcp-use` | mcp-tooling | 少一个客户端/框架层样本 |
| `01-corpus/protocol/mcp-spec` | protocol | **整条 protocol 分类为空**，MCP 规范章节无法直读 |

另有一类更隐蔽的缺口：`anthropics-claude-code`（158,695 stars）**连目录都没建**，属于「克隆失败且未留下空目录」。

完整的 44 个候选仓库处置分布（核对 `00-manifest/clone-log/`）：

| 状态 | 数量 | 说明 |
|---|---:|---|
| 有文件（可用） | 15 | 见 `02-analysis/02-corpus-map.md` |
| 空目录 | 5 | 上表 |
| 无目录，但有显式 FAIL 记录 | 18 | `00-manifest/clone-log/rescue-status.txt` 中 18 条 `FAIL` 行 |
| 无目录，且无任何克隆记录 | 6 | `contains-studio/agents`、`anthropics/claude-plugins-official`、`VoltAgent/awesome-agent-skills`、`smithery-ai/cli`、`modelcontextprotocol/create-python-server`、`modelcontextprotocol/example-remote-server`（第一批分片日志除 `shard-2.json` 外未保留） |

失败原因在日志里是统一的网络错误，不是仓库问题：`rescue-status.txt` 记录 `Failed to connect to github.com port 443 after ~21000 ms`、`Recv failure: Connection was reset`；`anthropics-claude-code` 是 `RPC failed; curl 28 Operation too slow. Less than 1000 bytes/sec ... last 90 seconds`（仓库 39.6 MB，慢速克隆被中断）。整个过程有 2 轮重试（`round 1: network down` → `round 2: network UP, cloning 28 repos`），救回 4 个（`cloudflare-mcp`、`mcp-create-typescript-server`、`mongodb-mcp-server`、`stripe-agent-toolkit`）。

**对结论的影响（必须承认的三条）**：
1. **协议层无一手证据**。MCP 的 tools/resources/prompts/transport/authorization 规范未克隆，凡涉及协议语义的表述只能回溯 `anthropics-skills` 的 `mcp-builder` 文档（见 `02-analysis/notes/03-mcp-authoring.md` 第 0 节已声明的缺失）。
2. **MCP 生态覆盖偏向官方/大厂**。缺失的是 github-mcp-server、awslabs/mcp、playwright-mcp、context7、serena、fastmcp 六个高星实现，留下的 11 个里企业/官方占多数——「MCP 工程实践」的结论是**头部样本**结论，不代表长尾社区。
3. **awesome-list 覆盖面被削弱**。punkpeye 缺失后，`awesome-lists` 分类只剩 6 个有文件的清单，无法做「清单收录量 vs 仓库质量」的相关分析。

### 0.4 三处口径偏差（本文已修正，原汇总未改）

| # | 问题 | 影响量 | 本文处理 |
|---|---|---|---|
| 1 | `skills.json` 的 `descriptionChars` 对**多行 YAML** 只取了首行 | 963 条中 7 条（全在 A 层），A 层中位从 379 → **523**（低估 144 字符，27%） | 按 YAML 折叠语义重算，下表给修正值 |
| 2 | block scalar（`description: \|-` / `>`）被解析成指示符本身 | `claude-api` 记为 2 字符（真值 1,068）、`academy-guide` 1（真值 992）、`discernment-nudge` 1（真值 983） | 同上，重算后与 `02-analysis/notes/01-skills-core.md` 的实测（claude-api 1,068）一致 |
| 3 | `mcp.json` 的 `hasCI` 对 11 个仓库**全判 false** | 实为 7/11 有 `.github/workflows`（见 4.2） | 用文件系统核对后给出双值 |

> 第 1、2 条的原文数据仍保留在 `02-analysis/raw/skills-summary.json` 与 `05-reports/catalog-skills.md` 的 `desc` 列中（例如 `claude-api` 的 desc 显示为 2）。引用那张表时请以本文为准。

---

## 1. description 的量化规律

**本节结论**：description 长度的分层差异是 5.4 倍（523 vs 96），但真正区分手写与生成的是**三个语义信号**——触发句、用户原话、负向边界，生成式样本这三项几乎为零。

### 1.1 长度分布（n=963，YAML 折叠后修正值）

| tier | n | min | p25 | 中位 | p75 | p90 | max | 均值 | ≥900 字符 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| A-official | 76 | 68 | 318 | **523** | 976 | 1,016 | 1,068 | 606 | 25（33%） |
| B-curated-community | 15 | 79 | 91 | **107** | 196 | 225 | 375 | 154 | 0 |
| C-aggregator | 872 | 68 | 94 | **96** | 100 | 161 | 661 | 112 | 0 |
| 手写合计（A+B） | 91 | 68 | 226 | 379 | 950 | 1,015 | 1,068 | 532 | 25（27%） |

分段分布（0–100 / 100–200 / 200–400 / 400–800 / ≥800 字符）：A 层 2 / 3 / 26 / 19 / 26，B 层 5 / 6 / 4 / 0 / 0，C 层 665 / 162 / 40 / 5 / 0。**C 层 76% 落在 0–100 区间，A 层 34% 落在 ≥800 区间**，两端几乎没有重叠。

两个可直接用的判据：
- **1024 字符硬上限被顶满**。A 层 33% 落在 ≥900 区间，`ecs-devops` 恰好 1,024（贴线）；唯一越限的是 `claude-api` 1,068 字符——而它正是 `02-analysis/notes/01-skills-core.md` A4 节用 `quick_validate.py` 复刻校验跑出的**唯一 FAIL 样本**。上限是真实生效的约束。
- **短不等于差**。`obra-superpowers` 中位仅 107 字符却拿下 93% 的触发句覆盖率（见 1.2）：它把触发条件压进一句话（`Use when encountering any bug, test failure, or unexpected behavior`），而不是靠堆长度。

### 1.2 三个语义信号（按仓库，避免 tier 混淆）

| 仓库 | tier | n | desc 中位 | 触发句 | ≥2 个 when 条件 | 用户原话引用 | 动词开头 | 负向边界 |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| mcp-servers | A | 11 | 353 | 91% | 91% | 9% | 27% | 9% |
| microsoft-mcp | A | 7 | 360 | 71% | 0% | 0% | 43% | 0% |
| anthropics-skills | A | 20 | 319 | 70% | 15% | 25% | 40% | 20% |
| aws-apex-skills | A | 38 | 960 | 68% | 13% | **47%** | 39% | **61%** |
| obra-superpowers | B | 15 | 107 | **93%** | 0% | 7% | **93%** | 0% |
| composio（生成） | C | 864 | 96 | **1%** | 0% | 0% | **96%** | 0% |
| vivy-yi（手写） | C | 8 | 398 | **100%** | 0% | **100%** | 0% | 50% |

按 tier 汇总：

| 信号 | A-official | B-curated | C-aggregator | 手写合计（91） |
|---|---:|---:|---:|---:|
| 含触发句（`Use when` / `Use this skill` / `Triggers` / `Use for`） | 49（64.5%） | 14（93.3%） | 14（1.6%） | **63（69%）** |
| 含 ≥2 个 `when` 条件 | 18（23.7%） | 0 | 0 | 18（20%） |
| 含用户原话引用（引号短语） | 21（27.6%） | 1（6.7%） | 9（1.0%） | **22（24%）** |
| 动词开头 | 29（38.2%） | 14（93.3%） | 829（95.0%） | 43（47%） |
| 含负向边界（`Do NOT use` / `Skip` / `not for`） | 28（36.8%） | 0 | 0 | **28（31%）** |

三点读法：

1. **「动词开头」是生成式的标志，不是质量的标志**。composio 95%、obra 93% 都高，但前者是 `Automate {X} tasks via...` 模板的第一个词，后者是真的祈使句。单看这个指标会把模板文和大师课划等号——`patterns.json` 的 `verbStartRatio` 0.91 就属于这种误读风险。
2. **负向边界是最稀缺的信号**。全部 963 条里只有 28 条写了「什么时候**不要**用」，且 23 条来自 `aws-apex-skills` 一家（占该仓库 61%）。这与 `02-analysis/notes/01-skills-core.md` B3 节的手工计数（官方 19 个样本里反向触发出现 6 次）方向一致，但规模差异说明：**只有被「误触发」坑过的团队才会系统性地写否定句**。
3. **引用用户原话是最高区分度的写法**。aws 47% vs composio 0%。`eks-cost-intelligence` 的 `"how much am I wasting on EKS?"` 这类原文引用，是把「用户怎么说」直接写进 description 的唯一手段，也是 `patterns.json` `quotesUserPhrases: 24` 的来源（本文复核 22 条，差异来自 2 条用智能引号）。

### 1.3 一句话结论：生成式 vs 手写

> **生成式 skill 与手写 skill 的差异不在长度，而在「description 是否承担触发决策」**：872 条生成式样本用同一模板换主语（767 条命中 `Automate {X} tasks via Rube MCP (Composio)`，正文只有 175 种不同字数），description 只回答「做什么」；91 条手写样本里 69% 回答「什么时候用」、24% 给出用户原话、31% 划出「不要用」的边界——这三件事模板生成不出来。

---

## 2. 正文体量与结构

**本节结论**：手写 skill 的正文中位是 **14,931 字符**，与「SKILL.md 要短」的流行说法直接冲突；但这根中位线被 `aws-apex-skills` 一家抬高了 3,000 字符以上，Anthropic 官方参考库的真实中位只有 **7,818**。

### 2.1 体量分布

| tier | n | min | p25 | 中位 | p75 | p90 | max |
|---|---:|---:|---:|---:|---:|---:|---:|
| A-official | 76 | 27 | 8,902 | 16,760 | 26,945 | 35,317 | 114,424 |
| B-curated-community | 15 | 2,810 | 5,879 | 7,567 | 10,189 | 16,556 | 19,482 |
| C-aggregator | 872 | 27 | 2,834 | 2,860 | 2,912 | 4,604 | 25,650 |

手写样本（n=91）分档：<1 KB 4 个（4%）、1–3 KB 7 个（8%）、3–6 KB 7 个（8%）、6–15 KB 28 个（31%）、15–30 KB 32 个（35%）、>30 KB 13 个（14%）。

**79% 的手写 skill 正文超过 6 KB**，四成超过 15 KB。这不是「短小精悍」的图景。

### 2.2 逐层拆解：16,760 是被谁抬起来的

| 子集 | n | 正文中位 | 说明 |
|---|---:|---:|---|
| A-official 全部 | 76 | 16,760 | 汇总值 |
| └ aws-apex-skills | 38 | **19,943** | 企业 Terraform/IaC 样板，单 skill 覆盖一整套部署决策树 |
| └ 其余 A（anthropics + mcp-servers + microsoft） | 38 | 10,755 | 去掉企业样板后 |
| └└ anthropics-skills（官方参考库） | 20 | **7,818** | 与 obra-superpowers 的 7,567 几乎相同 |
| 手写合计（A+B） | 91 | 14,931 | |
| C composio（生成） | 864 | 2,860 | |

这里出现了一个「数据与直觉不符」的点：**官方参考库和社区精选库的正文体量几乎一样（7,818 vs 7,567）**，两者都远低于企业样板（19,943）。所以「官方 skill 很长」的说法，实质是「企业级样板很长」，样本构成导致的错觉。

### 2.3 反常识：references/ 外置并不让主文件变短

| 子集 | 有 `references/` | 正文中位 | 无 `references/` | 正文中位 |
|---|---:|---:|---:|---:|
| A-official | 37（49%） | **19,990** | 39（51%） | 9,138 |
| anthropics-skills | 2 | 10,986 | 18 | 7,774 |

教科书说法是「细节外置到 references/，SKILL.md 保持精简」。数据的方向相反：**有 references 目录的 skill，其主文件中位反而大 2.2 倍**。

解释这个张力，需要区分三种「长」：

1. **长 = 决策树密度**（aws-apex）：`ecs-build` 27,890 字符要同时覆盖 Fargate / EC2 ASG / Managed Instances 三种容量模型 × 4 种部署策略。这类 skill 的正文是「分支选择逻辑」，外置不了——一旦拆到 references，模型就得先读文件才能做决策，触发精度反而下降。
2. **长 = 内联的参考资料**（claude-api、add-azure-mcp-tools）：体量前两名都不是 references 型。

   | skill | 正文 | H2 数 | 表格数 | 有 references/ |
   |---|---:|---:|---:|---|
   | `claude-api`（anthropics） | 114,424 | 28 | **113** | 无 |
   | `add-azure-mcp-tools`（microsoft） | 95,728 | 23 | **38** | 无 |
   | `issue-triage`（mcp-servers） | 41,647 | 9 | 54 | 无 |
   | `release`（mcp-servers） | 40,495 | 9 | 6 | 无 |

   即：**当宿主/团队不支持多文件或作者不愿维护目录时，「把 API 表内联」是合法的降级策略**（claude-api 用 28 个 H2 做按需跳读索引来换常驻成本，`02-analysis/notes/01-skills-core.md` 第 0 节把它描述为「巨型路由型参考」）。
3. **长 = 产物规范**（docx/xlsx/pptx）：`docx` 只有 6,617 字符 / 92 行、`xlsx` 8,789 字符，因为重活压给了 `scripts/`——这才是「外置」的真实形态：**外置的是可执行代码，不是文档**（anthropics 20 个样本里 8 个带 `scripts/`）。

> 所以「细节该外置」这句话是对的，但外置的对象是 `scripts/`（不入上下文即可运行）；把 `references/` 当减负工具，数据不支持。

### 2.4 章节词频 Top 15（手写样本 n=91，H2 级）

| # | 标题 | 次数 | 占 91 |
|---:|---|---:|---:|
| 1 | overview | 21 | 23% |
| 2 | when to use | 18 | 20% |
| 3 | prerequisites | 14 | 15% |
| 4 | when to use this skill | 14 | 15% |
| 5 | workflow | 9 | 10% |
| 6 | sources | 9 | 10% |
| 7 | report output | 8 | 9% |
| 8 | how to use the references | 8 | 9% |
| 9 | assessment workflow | 7 | 8% |
| 10 | common rationalizations | 7 | 8% |
| 11 | purpose | 5 | 5% |
| 12 | don't use | 5 | 5% |
| 13 | dependencies | 4 | 4% |
| 14 | reference files | 4 | 4% |
| 15 | what gets assessed | 4 | 4% |

（与 `02-analysis/raw/patterns.json` 的 `sectionVocabulary` 完全一致，本文重新从 `skills.json` 的 `headings` 字段按 `## ` 前缀复算验证。）

三个结构性事实：
- **「什么时候用」被写在正文里 37 次**（`when to use` 18 + `when to use this skill` 14 + `don't use` 5）。这跟 `skill-creator` 的指导「所有 when-to-use 信息放 description，不放正文」不符——手写实践中，正文仍被当作第二道触发闸门。
- **标题词汇是长尾**：91 个 skill 共 677 个 H2，去重后 **486 个不同标题**，只出现一次的有 416 个（86%）。Top 10 只覆盖 17% 的 H2 次数。**没有通用骨架，只有通用原语**（overview / when to use / workflow / checklist 这些「槽位」）。
- **评审类 skill 形成了自己的方言**：`assessment workflow` 7、`common rationalizations` 7、`red flags` 4、`top guardrails (the high-cost mistakes)` 4、`rating rubric` 3、`the iron law` 3——全部来自 `obra-superpowers` 与 aws-apex 的 review 型 skill。

### 2.5 布局原型（手写 n=91，互斥口径）

| 布局 | 次数 | 占比 |
|---|---:|---:|
| single-file（只有 SKILL.md） | 40 | 44% |
| references | 22 | 24% |
| references+scripts | 8 | 9% |
| references+assets | 7 | 8% |
| scripts | 7 | 8% |
| references+scripts+assets | 4 | 4% |
| assets | 2 | 2% |
| scripts+assets | 1 | 1% |

分 tier 看非互斥的目录存在率（`skills-summary.json`）：有 `scripts/` 的 A 17（22%）/ B 3（20%）/ C 9（1%）；有 `references/` 的 A 37（49%）/ B 4（27%）/ C 1（0.1%）；有 `assets/` 的 A 13（17%）/ B 1（7%）/ C 3（0.3%）；**纯单文件的 A 11（14%）/ B 6（40%）/ C 857（98%）**。

**手写与生成的布局分界线在 98% vs 14%**：生成式样本几乎必然是单文件（857/872），手写的近半数会带 references。

### 2.6 结构密度（比体量更稳的指标）

| 指标 | A-official（76） | B（15） | C（872） |
|---|---:|---:|---:|
| H2 数中位 | 8 | 8 | 6 |
| H2 ≥8 的占比 | 51% | 60% | 2% |
| 表格数中位 | 15 | 14 | 7 |
| 表格数为 0 | 32% | 13% | 4% |
| 代码块中位 | 3 | 4 | 4 |
| 列表项中位 | 36 | 27 | 13 |

手写样本 H2 分布：p25=5、中位 8、p75=10、max=28。**「8 个上下的 H2 + 15 张表 + 30 个以上列表项」是手写 skill 的典型密度**，可以直接当写作时的对照基线。反过来，29% 的手写 skill 一个代码块都没有（B 层 13%、A 层 3 个），说明「必须带可执行片段」不是硬要求。

---

## 3. frontmatter 生态

**本节结论**：963 条里 frontmatter 只用到了 10 个字段，`name`+`description` 是唯一公约数；**第三方宿主扩展字段一个都没有出现**，仅有的两类「非规范字段」分别来自 Claude Code 宿主和 composio 的私有打包约定。

### 3.1 字段频次

| 字段 | 总计/963 | A（76） | B（15） | C（872） | 性质 |
|---|---:|---:|---:|---:|---|
| `name` | 963 | 76 | 15 | 872 | Agent Skills 规范必填 |
| `description` | 963 | 76 | 15 | 872 | 规范必填 |
| `requires` | 832 | 0 | 0 | 832 | **聚合层私有**（值恒为 `mcp: [rube]`） |
| `license` | 33 | 18 | 0 | 15 | 规范可选 |
| `disable-model-invocation` | 13 | 13 | 0 | 0 | **Claude Code 宿主** |
| `category` | 10 | 0 | 0 | 10 | **聚合层私有** |
| `argument-hint` | 6 | 6 | 0 | 0 | **Claude Code 宿主** |
| `allowed-tools` | 3 | 3 | 0 | 0 | 规范可选 |
| `metadata` | 3 | 3 | 0 | 0 | 规范可选 |
| `user-invocable` | 2 | 2 | 0 | 0 | **Claude Code 宿主** |
| `compatibility` | 0 | 0 | 0 | 0 | 规范可选（无人使用） |

### 3.2 宿主扩展字段说明了什么

- **覆盖率 29%（22/76）**：A 层有 22 个 skill 在 `name`/`description` 之外还写了别的字段。其中 **17 个（22%）用了白名单外字段**——`disable-model-invocation` 13 次、`argument-hint` 6 次、`user-invocable` 2 次（有重叠）；另 5 个只用了白名单内的 `allowed-tools` 与 `metadata`。
- **分布极度集中**：这 22 个来自 3 个仓库——`mcp-servers` 11 个（全部是 `disable-model-invocation`）、`microsoft-mcp` 6 个（`argument-hint` + `user-invocable` + `disable-model-invocation`）、`aws-apex-skills` 5 个（`allowed-tools` + `metadata`，均在白名单内）。**`anthropics-skills` 官方参考库 20 个样本里，白名单外字段出现 0 次。**
- 三个 Claude Code 字段（`disable-model-invocation`、`argument-hint`、`user-invocable`）合计 21 次，语义都是「控制宿主何时/如何暴露这个 skill」——这是**把触发策略从 description 里搬到元数据**的做法，与 2.4 观察到的「正文里写 when to use」是同一个需求的两条实现路径。
- **`compatibility` 零使用**：规范里预留的字段没人用，说明规范演进速度快于实践采纳。

### 3.3 聚合层的字段会直接违反官方校验器

`composio` 的 `requires`（832）和 `category`（10）都不在 `quick_validate.py` 的 `ALLOWED_PROPERTIES = {'name','description','license','allowed-tools','metadata','compatibility'}` 白名单内（出处：`02-analysis/notes/01-skills-core.md` A1 节）。按校验器逻辑，这 842 条会全部报 `Unexpected key(s) in SKILL.md frontmatter`。

这不是「composio 写错了」，而是暴露了一个结构性问题：**同一份 SKILL.md 在不同宿主/市场里的合法性不同**。Anthropic 官方校验器只认 6 个键，而市场分发方需要 `requires`（依赖声明）和 `category`（分类）这类字段。跨宿主打包时，这类字段必须外置到清单文件（如 `01-corpus/awesome-lists/composio-awesome-claude-skills/composio-skills/.claude-plugin/marketplace.json`），不能塞进 SKILL.md——否则会被官方校验器判死。

---

## 4. MCP 服务器侧

**本节结论**：11 个仓库的语言分布均衡（ts 4 / py 4 / js 2 / cs 1），测试信号覆盖 73%，但**两个自动化指标不可信**：`hasCI` 全为假阴性，工具名自动提取只成功 1/11。

### 4.1 仓库级指标

| 仓库 | 语言 | 代码文件 | LOC | 测试 | CI workflows | Docker | README 字符 | 自动提取工具 |
|---|---|---:|---:|---|---:|---|---:|---:|
| `mcp-servers` | ts | 375 | 120,504 | ✓ | 12 | ✓ | 1,519 | **44** |
| `microsoft-mcp` | cs | 4,392 | 530,635 | ✓ | 17 | ✓ | 18,177 | 2 |
| `mongodb-mcp-server` | ts | 637 | 122,116 | ✓ | 23 | ✓ | 114,128 | 0 |
| `cloudflare-mcp` | ts | 236 | 303,743 | ✓ | 4 | ✗ | 518 | 0 |
| `stripe-agent-toolkit` | js | 18 | 2,730 | ✓ | 3 | ✗ | 1,208 | 0 |
| `aws-apex-skills` | py | 126 | 53,316 | ✓ | 13 | ✓ | 14,091 | 0 |
| `anthropics-skills` | py | 78 | 23,415 | ✓ | 0 | ✗ | 5,643 | 0 |
| `obra-superpowers` | js | 24 | 5,159 | ✓ | 0 | ✗ | 14,835 | 0 |
| `composio` | py | 63 | 17,060 | ✗ | 1 | ✗ | 1,226 | 0 |
| `vivy-yi` | py | 1 | 223 | ✗ | 0 | ✗ | 1,689 | 0 |
| `mcp-create-typescript-server` | ts | 1 | 203 | ✗ | 0 | ✗ | 896 | 0 |

（代码文件/LOC/README 来自 `02-analysis/raw/mcp.json`；CI workflows 为本文对 `.github/workflows/` 的实际文件计数。）

### 4.2 CI 覆盖率：自动探测 0%，人工核对 64%

`mcp-summary.json` 报告 `hasCI: 0`、`hasTests: 8`、`hasDocker: 4`。人工核对 `.github/workflows` 后：

| 信号 | 自动探测 | 实际核对 | 差距原因 |
|---|---:|---:|---|
| 有测试 | 8/11（73%） | 未逐一复核 | 测试文件存在即判真，可信 |
| 有 Docker | 4/11（36%） | 未逐一复核 | Dockerfile 存在即判真，可信 |
| 有 CI | **0/11（0%）** | **7/11（64%）** | 探测器未命中 `.github/workflows/*.yml`，**全假阴性** |

有 workflows 的 7 个：`microsoft-mcp`（17 个）、`mongodb-mcp-server`（23）、`mcp-servers`（12）、`aws-apex-skills`（13）、`cloudflare-mcp`（4）、`stripe-agent-toolkit`（3）、`composio`（1）。无 workflows 的 4 个：`anthropics-skills`、`obra-superpowers`、`vivy-yi`、`mcp-create-typescript-server`。

> 教训：凡是「生态里 X% 的仓库没有 CI」这类结论，必须先核对探测器口径。本报告不采用 `hasCI=0`。

### 4.3 README 长度

中位 **1,689 字符**（n=11），但分布极偏：最短 `cloudflare-mcp` 518 字符、最长 `mongodb-mcp-server` 114,128 字符。README 长度与代码量无相关——`cloudflare-mcp` 有 236 个代码文件 / 303,743 行却只有 518 字符 README，`mcp-create-typescript-server` 只有 1 个代码文件却写了 896 字符。

`mcp-summary.json` 的 README 探针（install 4、clientSetup 3、usage 2、toolsTable 2、license 2、badges 2、config 1、contributing 1、security 0、troubleshooting 0）说明：**「安全说明」和「故障排查」两个章节在 11 个仓库里出现 0 次**——这是 MCP 文档最一致的空白。

### 4.4 工具命名的可提取性（含人工抽样结论）

自动提取只在 1 个仓库成功（`mcp-servers`，44 个名字）。但这 44 个里有 **17 个是不可用形式**：`GitTools.STATUS.value` × 14、`TimeTools.GET_CURRENT_TIME.value` × 3——提取器把 TS 枚举的访问路径当成了工具名。真实可读的名字是 27 个（`read_file`、`list_directory_with_sizes`、`create_entities`、`sequentialthinking`、`fetch` 等）。

对三个仓库做人工抽样（用 `grep` 定位注册语句）：

| 仓库 | 声明机制 | 实际名字样本 | 服务前缀 | 命名风格 |
|---|---|---|---|---|
| `mcp-servers`（官方参考服务器） | TS 显式注册字符串 | `read_file`、`list_directory`、`search_nodes`、`fetch` | **无** | snake_case，动词开头 |
| `mongodb-mcp-server` | `static toolName = "..."` | `find`、`create-index`、`atlas-create-cluster`、`atlas-list-projects` | `atlas-` / `mongodb-` | **kebab-case**，动词开头 |
| `microsoft-mcp`（Azure） | C# 命令类属性 `Name = "get"` | `get`、`create`、`list`、`delete`、`update`、`manage` | **无**（靠命令组 `azmcp keyvault secret` 消歧） | 单词，动词开头 |

关键校正：
1. **`mcp-builder` 的 `snake_case + 服务前缀 + 动词开头` 三件套在真实仓库里只兑现了 1.5 条**。三个仓库都是动词开头（唯一一致项），但 `mcp-servers` 没有服务前缀，`mongodb` 用 kebab-case 而非 snake_case，Azure 用裸动词靠命令树消歧。出处对照：`02-analysis/notes/03-mcp-authoring.md` B.1 节引 `mcp_best_practices.md` 的规范要求。
2. **C# / attribute 式注册无法自动提取，差距是数量级的**。`microsoft-mcp` 自动提取 2 个（`bareCSharpToolAttrs: 2`），而 `grep 'Name = "[a-z]'` 在同一仓库命中 830 处（含测试夹具的对象初始化，需人工剔除）；仅 `Azure.Mcp.Tools.KeyVault` 一个工具包就有 8 个命令类（`get`/`create`/`import` × secret/certificate/key/admin）。**真实工具数在数百量级，自动提取漏了 99% 以上。**
3. **任何「工具数量分布」的结论都不可用**。`mcp-summary.json` 的 `totalTools: 44` 实际只代表 1 个仓库、且其中 39% 是解析残渣；`toolCountDistribution` 只有 1 行也是同一原因。
4. 可提取的那 44 条仍给出了有效信息：`namingStyle` = snake 25 / other 17 / camel 2；`avgToolNameLen` 17 字符；`verbFirstRatio` 0.5（扣掉 17 个残渣后实际接近 1.0）。

---

## 5. 十条数据支持的结论

1. **description 长度是分层变量而非质量变量**：手写中位 523 字符 vs 生成 96 字符（5.4 倍），但两端的极值说明长度不决定效果——`obra` 用 107 字符拿到 93% 触发句覆盖，`ecs-devops` 用满 1,024 字符。
2. **手写 skill 的正文中位是 14,931 字符，跟「SKILL.md 要短」的说法冲突**：79% 超过 6 KB、35% 在 15–30 KB、14% 超过 30 KB；最大 `claude-api` 114,424 字符。
3. **「官方 skill 特别长」是样本构成的错觉**：`anthropics-skills` 正文中位 7,818，与 `obra-superpowers` 的 7,567 几乎相同；把 A 层抬到 16,760 的是 `aws-apex-skills`（19,943，n=38，占该层一半）。
4. **references/ 外置与主文件变长正相关**：A 层有 references 的 37 个中位 19,990，无 references 的 39 个中位 9,138（2.2 倍）。外置的应是 `scripts/`，不是文档。
5. **体量最大的两个 SKILL.md 都是「内联参考资料」**：`claude-api`（114,424 字符 / 28 H2 / 113 表）与 `add-azure-mcp-tools`（95,728 / 23 H2 / 38 表），两者都没有 `references/` 目录。
6. **触发决策的三件套只存在于手写样本**：触发句 69% vs 1.6%、用户原话引用 24% vs 1.0%、负向边界 31% vs 0%。生成式样本的 description 只回答「做什么」。
7. **负向边界是最稀缺也最值钱的信号**：963 条里仅 28 条写了 `Do NOT use / Skip / not for`，其中 23 条来自 `aws-apex-skills`（该仓库覆盖率 61%），其余 6 个仓库合计 5 条。
8. **标题词汇是长尾，没有通用骨架**：91 个手写 skill 共 677 个 H2、去重 486 个，只出现一次的占 86%；Top 10 标题只覆盖 17% 的 H2 次数。可用的是「槽位」（overview / when to use / workflow / checklist），不是模板。
9. **frontmatter 是极简的，宿主扩展字段集中在两家**：`name`+`description` 覆盖 100%，其余 7 个字段（不含 `requires`）总出现 70 次；白名单外的 Claude Code 专有字段共 17 个 skill 使用，全部出现在 `mcp-servers`（11）与 `microsoft-mcp`（6），官方参考库 0 次；聚合层的 `requires`/`category` 842 次不在官方白名单内。
10. **MCP 侧的两个自动化指标不可信**：`hasCI` 自动探测 0/11 而实际 7/11（64%）有 workflows；工具名自动提取只覆盖 1/11 仓库，且提取到的 44 条里 17 条是 `X.Y.value` 残渣，C# 仓库漏提取 99% 以上。

---

## 6. 数据局限与下一步

### 6.1 哪些仓库缺失（影响哪些结论）

| 缺失仓库 | stars | 直接后果 |
|---|---:|---|
| `modelcontextprotocol/modelcontextprotocol`（mcp-spec） | 9,877 | 协议语义（tools/resources/prompts/transport/authz）**无一手依据**，只能引 `mcp-builder` 文档 |
| `modelcontextprotocol/python-sdk` | 25,110 | 装饰器式注册、pydantic schema 生成无法实证 |
| `modelcontextprotocol/typescript-sdk` | 13,894 | 同上（TS 侧） |
| `anthropics/claude-code` | 158,695 | 宿主如何消费 skills/plugins、触发机制的官方说明缺失 |
| `punkpeye/awesome-mcp-servers` | 98,993 | 最大 MCP 清单缺失，生态覆盖面统计失真 |
| `github/github-mcp-server`、`awslabs/mcp`、`microsoft/playwright-mcp`、`upstash/context7`、`oraios/serena`、`jlowin/fastmcp`、`executeautomation/mcp-playwright` | 5,686–66,177 | MCP 工具设计与 token 经济性的高星样本缺失，第 4 节只剩 4 个有足够代码量的样本 |
| `modelcontextprotocol/registry`、`quickstart-resources`、`supabase-mcp` | 1,253–8,641 | 分发元数据（server.json）与最小骨架无法对比 |

### 6.2 哪些指标不可靠

| 指标 | 不可靠原因 | 处置建议 |
|---|---|---|
| `mcp.json` 的 `hasCI` | 全假阴性（实际 7/11） | 不要引用；用 `.github/workflows` 计数 |
| `mcp.json` 的 `toolCount` / `toolNames` / `toolCountDistribution` | 只覆盖 1/11 仓库，44 条里 17 条是残渣 | 不要引用总量；只在 `mcp-servers` 单仓库内使用 |
| `mcp.json` 的 `hasTests` / `hasDocker` | 仅按文件存在性判断，未验证是否可运行 | 可作「有无」信号，不可作质量分 |
| `skills-summary.json` 的 `descriptionChars`（A 层） | 多行 YAML 只取首行 + block scalar 解析失败 | 用本文 1.1 的修正值；`catalog-skills.md` 的 `desc` 列同受影响 |
| `tier=C-aggregator` 当「生成式」用 | vivy-yi 的 8 条是手写 | 按仓库区分，不用 tier 代理 |
| 各分组的中位数/分位数 | 除 C 层外，各组 n<80，A 去掉 aws 后仅 38；`obra` 组 n=15 | 引用时带上 n；不要在小样本上做 p90 比较 |
| 「流行度 × 质量」相关分析 | 3 个已克隆仓库（`mongodb-mcp-server`、`stripe-agent-toolkit`、`mcp-create-typescript-server`）来自 `repos-extra.json`，**不在 `repo-meta.json` 里，无 stars/license 数据** | 结论必须标注「未统计」 |

### 6.3 下一步（按性价比排序）

1. **补克隆 4 个关键仓库**：`modelcontextprotocol/modelcontextprotocol`（协议）、`anthropics/claude-code`（宿主）、`modelcontextprotocol/python-sdk`（装饰器范式）、`punkpeye/awesome-mcp-servers`（生态清单）。前两个不补，报告 4 与「skill↔MCP 两层架构」的结论都只有二手依据。
2. **修 3 个分析脚本**（`04-scripts/analyze-mcp.mjs`、`analyze-skills.mjs`）：CI 探测改查 `.github/workflows/**`；description 解析改用 YAML 库或至少支持 block scalar + 续行；工具提取增加 C# `[McpServerTool]` / `Name = "..."` 与 Python `@mcp.tool` 分支。
3. **人工抽样补足工具命名**：目前只有 3 个仓库的抽样结论（snake_case / kebab-case / 裸动词三种制），建议再抽 5 个仓库，把「命名制式与宿主/生态的关系」从 3 个样本做成可引用的小样本统计。
4. **把 density 指标做成校验器**：2.6 节的「H2 8 个 / 表格 15 张 / 列表项 36 个」可以直接写进 `03-skills/skill-authoring/scripts/validate_skill.mjs`，作为「低于基线」的提示项（不作为失败项）。
5. **补 `repo-meta.json`**：把 `repos-extra.json` 里的 14 个候选也纳入元数据抓取（`04-scripts/fetch-repo-meta.ps1`），否则任何跨仓库对比都会缺 3 行。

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
