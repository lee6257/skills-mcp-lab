# 02 · 社区标杆与企业样板：Agent Skills 的「写法工程学」

> 分析对象：[obra/superpowers](../../01-corpus/skills/obra-superpowers/README.md)（社区标杆 v7.0.2，15 个 skill）+ [aws-apex-skills](../../01-corpus/skills/aws-apex-skills/README.md)（企业样板，29 个 skill + 10 个 class）。方法：原文精读 + 结构统计（frontmatter 长度、SKILL.md 行数、检查项、manifest 矩阵），不改动语料。
> 结论先行：两个体系的共识是「skill 是被 agent 消费的**行为代码**，不是文档」；分歧只在**信任来源**——superpowers 信任测试（TDD），APEX 信任构建期约束（classes + CI + evals）。

## 0. 语料索引与证据口径

| 证据 | 位置 | 用途 |
|---|---|---|
| 元技能正文（399 行） | [writing-skills/SKILL.md](../../01-corpus/skills/obra-superpowers/skills/writing-skills/SKILL.md) | A 节主干：TDD 映射、Iron Law、类型、反模式 |
| 官方最佳实践汇编（~1150 行 / 46KB） | [references/anthropic-best-practices.md](../../01-corpus/skills/obra-superpowers/skills/writing-skills/references/anthropic-best-practices.md) | 自由度、progressive disclosure、eval 驱动、脚本规约 |
| 触发与发现 | [references/discovery.md](../../01-corpus/skills/obra-superpowers/skills/writing-skills/references/discovery.md) | B 节：description 禁令、命名、token 预算 |
| 测试法 | [references/testing-skills-with-subagents.md](../../01-corpus/skills/obra-superpowers/skills/writing-skills/references/testing-skills-with-subagents.md) | C 节：压力场景、rationalization、meta-test |
| 防跳步 + 说服 | [bulletproofing.md](../../01-corpus/skills/obra-superpowers/skills/writing-skills/references/bulletproofing.md) / [persuasion-principles.md](../../01-corpus/skills/obra-superpowers/skills/writing-skills/references/persuasion-principles.md) | D 节 12 条写法 |
| 流程型样本 | [brainstorming/SKILL.md](../../01-corpus/skills/obra-superpowers/skills/brainstorming/SKILL.md)（316 行，含 HARD-GATE） | A.11 结构解剖 |
| 宿主移植（850 行）+ 12 个 manifest | [porting-to-a-new-harness.md](../../01-corpus/skills/obra-superpowers/docs/porting-to-a-new-harness.md) | F 节 |
| 设计哲学（234 行）+ 7 篇 ADR | [skill-design.md](../../01-corpus/skills/aws-apex-skills/docs/design/skill-design.md) / [docs/adr](../../01-corpus/skills/aws-apex-skills/docs/adr/README.md) | E 节：分类、ADR、边界 |
| 企业版元技能 | [apex-new-skill/](../../01-corpus/skills/aws-apex-skills/skills/apex-new-skill/SKILL.md) + `evals.md` / `repo-checks.md` / `pull-request.md` | E.6 |
| 一致性机器 | `classes/apex-base/`（class.yaml + 6 个 check）、`misc/sync-classes.py`、`steward/scripts/run_checks.py`、`misc/evals/` | E.5 |

实测统计（本笔记口径，非引用）：superpowers `skills/` 下 15 个目录全部单文件 `SKILL.md`，最重的 `writing-skills` 拆 8 个 references；APEX 29 个 `SKILL.md` 平均 186 行、最长 392 行（eks-recon）、最短 16 行（eks-operation-review）；APEX description 实测 709–1109 字符（apex 785、ecs-architect 1030、eks-best-practices 1029、eks-recon 1109）。
反向统计：superpowers description 平均约 15 词。**同一份「官方最佳实践」被两个组织推向两个极端**，原因见 B.6。

### 0.1 两体系对照：同一目标，两种信任来源

| 维度 | superpowers | APEX |
|---|---|---|
| 一致性从哪来 | 每个 skill 自己**被测过**（subagent 压力测试 + eval harness） | 每个 skill 被**同一组 class 规则 + CI** 约束 |
| 规则载体 | 正文散句 + Red Flags / rationalization 表 | `rules.md` 的 **rule id**（`apex.mcp-first`），构建期复制进标记块 |
| 共享方式 | 交叉引用 skill 名（`REQUIRED BACKGROUND:`），不复制文本 | **build-time copy**，无运行时依赖，单 skill 可整包拷出 |
| 质量门 | eval harness（superpowers-evals / Gauntlet）+ 人工 PR 审查 | 13 类确定性检查 + evals + ADR + 双轮 review |
| 变更哲学 | 行为内容改动必须附 **eval 证据**，否则拒收 | 改规则 = 一次 PR：改 class + 全量拷贝 + `--check` 必过 |
| 产品形态 | 15 个通用过程 skill，零依赖、多宿主 | 29 个领域 skill + router + runbook + class，面向客户交付 |
| description 长度观 | 越短越好，只写 when | 可到 900 字符并**接受截断**（入口有前门命令兜底） |
| 组织记忆 | `AGENTS.md` 写明「94% PR 被拒」+ 拒收清单 | `docs/adr/*` + 设计笔记（**公开承认「设计了但还没建」的部分**） |

三条仲裁结论：① 唯一尖锐冲突是 description 该不该写 what——官方汇编要求「what + when」，superpowers 实测「what/流程摘要」会让 agent 跳过正文；仲裁原则：**description 承载「选不选它」，正文承载「怎么做」**，「域范围/产出物」可写、「步骤顺序」不可写，APEX 的 what 实为「域 + 产出物」，不违此原则。② 两种信任来源应叠加：superpowers 的失败模式是「15 个 skill 各自漂移」，APEX 的失败模式是「class 空洞化、check 只验文本不验行为」。③ 企业侧的隐形成本要提前认领：class 一改 = N 份 diff；每句话进 class 就被复制 N 次，所以 class 必须小。

## A. 写 skill 的元规则（superpowers writing-skills）

### A.1 第一命题：写 skill = 给流程文档做 TDD

| TDD 概念 | skill 创作对应物 |
|---|---|
| 测试用例 | 带压力的 subagent 场景 |
| 生产代码 | `SKILL.md` |
| RED / GREEN / Refactor | 无 skill 时违规（baseline）/ 放入后遵守 / 补漏洞且保持遵守 |
| 先写测试 | **先跑 baseline，再写 skill**；最小实现 = 只针对已观察到的违规 |

核心句可压缩为：**如果你没亲眼看着 agent 在没有 skill 时失败，你就不知道 skill 该教什么。** 这条取消了「我觉得 agent 会犯这个错」的合法性。

### A.2 skill 是什么 / 不是什么

是：可复用的 technique、pattern、tool、reference guide，即「给未来 agent 的参考指南」。
不是：`Narratives about how you solved a problem once`。推论——**主体应是「下一次仍成立的东西」**，会话号、事故号、一次性上下文都属噪声；反模式第一条即 `Narrative Example`，理由是「太具体、不可复用」。

### A.3 何时该写、何时不该写

| 该写 | 不该写 |
|---|---|
| 技巧对你并不显然 | 一次性方案 |
| 你会跨项目反复引用 | 别处已有良好文档的标准做法 |
| 模式足够普适（非项目专属） | 项目专属约定（写进 instructions 文件） |
| 别人也能受益 | **机械性约束**：能用 regex/校验强制执行的去自动化，文档只留给判断题 |

最后一条最易被忽略：**凡能被脚本判定的规则，都不该只写成散文**——这正是 APEX 用 classes + checks 覆盖的那片地（E.5）。

### A.4 类型：写什么、怎么测

按内容分三类：**Technique**（有步骤的具体方法，如 condition-based-waiting）、**Pattern**（看问题的心智模型，如 flatten-with-flags）、**Reference**（API/语法/工具文档，如 pptx）。
按功能再分一类：**Discipline-Enforcing**（规则型，如 TDD、verification-before-completion）。两套分类正交——discipline skill 的内容常是 technique 或 pattern，但测试标准是「最大压力下仍遵守」（C.1）。

### A.5 目录结构与拆分判据

**扁平命名空间**：`skills/<name>/SKILL.md` 全部平铺在一个可搜索空间，不做两级分类（发现成本 > 组织美感）。只有两类内容值得单独成文件：**重参考（100+ 行）**与**可复用工具（脚本/模板）**；原则与 <50 行代码模式留在正文。三种形态：self-contained / skill + reusable tool / skill + heavy reference（如 `pptx/`：SKILL.md + 600 行 API + 500 行 XML + scripts/）。
脚本调用一律带解释器（`bash scripts/tool.sh`、`node scripts/tool.js`），**不写裸路径**——部分插件打包会剥掉可执行位（F.6 有 APEX 同构证据）。

### A.6 语气与叙述规范（可直接照抄）

① 第二人称祈使句面向 agent（"Before you reply, ask yourself…"）；② 术语固定且有意图：全仓用 **"your human partner"**，AGENTS.md 明说这是刻意选择、「不等于 the user」，改词属行为改动需 eval 证据；③ 不向使用者背诵 skill——brainstorming 直接写 "You never need to quote this skill to your human partner."；④ 对人说话时 "plain language, pitched just a little above where your human partner is"，"never use process jargon"。
⑤ **一个优秀示例胜过多语言示例**：禁止 JS/PY/Go 三份等价实现（`Multi-Language Dilution`，「你很擅长移植，一个好例子就够」）；⑥ 通用标签是反模式（`helper1`/`step3`/`pattern4` → 语义标签）；⑦ 流程图里不写代码，决策不明显时才画图（另有 `references/flowcharts.md` 与 graphviz 约定）；⑧ 一致性术语不是风格偏好，而是「让 agent 不必猜同义词」。

### A.7 Iron Law 与「无例外」写法

```
NO SKILL WITHOUT A FAILING TEST FIRST
```

适用于**新 skill 和 skill 的编辑**。「先写后测？删掉重来。」紧跟穷举式封堵：不为「简单补充/只加一节/文档更新」开例外、不留作 reference、不在跑测试时顺手适配、delete 就是 delete。这段结构本身就是 D 节模板：**规则 + 穷举反例 + 一句话判定**。

### A.8 Match the Form to the Failure（最反直觉，本笔记高价值发现）

写指引前先给 baseline 失败**分类**，因为「能防住一种失败的形式，在另一种失败上会反向恶化」：

| baseline 失败 | 正确形式 | 错误形式 |
|---|---|---|
| 知道规则、压力下仍违反 | 禁令 + rationalization 表 + red flags | 软性建议（prefer / consider） |
| 遵守了但产出形状不对 | **正向 recipe/contract**：说明产出由哪些部分按什么顺序组成 | 禁令清单（don't restate / never narrate） |
| 漏了必需元素 | 结构性槽位（模板里的 REQUIRED 字段） | 模板旁的散文提醒 |
| 行为应视条件而变 | 以**可观察谓词**为键的条件句 | 无条件规则 + 豁免条款 |

三条附则（均有实测）：① **禁令在「塑形」问题上会反噬**——dispatch-prompt 措辞对抗中，禁令组产生的多余内容明显多于 recipe 组，甚至劣于「无指引」对照组；② **不要加 nuance clause**——"Don't X unless it matters" 让谈判重新开张，在获胜 recipe 后追加一句即从「稳定」退化到「噪声」；③ **豁免条款不起作用**——"This limit doesn't apply to code blocks" 依然压制 code blocks，只能重构结构让规则够不到。

### A.9 部署闸门（STOP gate）

写完任何 skill 必须停下走完部署清单，禁止批量生产（"batching is more efficient" 被明确列为借口）。清单三段（RED/GREEN/REFACTOR）+ 质量项 + 部署项；RED 第一项就是「构造 3 个以上叠加压力」——没有压力场景不算测过。

### A.10 上下文经济学（与官方汇编对齐）

① `context window is a public good`；默认假设 agent 已足够聪明，只补它没有的；每段自问「能否抵偿 token 成本」。② 三级预算：getting-started 工作流 <150 词、高频加载 skill <200 词总量、其他 <500 词、`SKILL.md` 正文 <500 行。③ **自由度**匹配脆弱度：多解→文字指引（高）；有偏好模式→伪代码/带参脚本（中）；易错且必须一致→固定脚本且「不要改这条命令」（低）；类比「悬崖窄桥给护栏，开阔田野给方向」。④ **progressive disclosure** 三法：高层导览+引用、按 domain 分文件（`reference/finance.md` 而非 `docs/file1.md`）、条件式细节。⑤ **引用只准一层深**：嵌套引用会让 agent 用 `head -100` 预览而读不全；>100 行的引用文件必须带目录。
反模式：时间敏感信息（改为 `Old patterns` 折叠区）、术语漂移、Windows 反斜杠路径、一次给 5 个可选库（给默认值 + 逃逸口）。

### A.11 流程型 skill 的组织解剖（brainstorming）

它不是 checklist，而是**对话状态机 + 硬闸门**。可复用骨架顺序：定位 → 入口判定 → 顺序 → 每步产出与预算 → 闸门 → 红旗 → 可选能力。

1. **先给自我定位并命名失败模式**：「你很擅长构建，你构建的是你以为对方想要的，而那个以为通常比感觉上更薄」——先解释为什么需要流程，比先讲步骤更能换来配合。
2. **二元入口判定**：信息全在请求里（「把图标改成矢车菊蓝」）→ 直接做并说明；缺非平凡信息 → 开对话。避免一律走重流程。
3. **顺序强制且编号**：单开一条消息列方案由对方选 → 写设计文档（短或全）→ 拿到批准 → 调 `writing-plans`。
4. **Look Before You Ask**：先读上下文与代码，"never ask what the project already answers"，不重开已定决策。
5. **首条消息有预算**：整条约 200 词；结构 = 复述需求形状 + 查到的事实 + 一行邀请纠正 + **一个**开放问题。
6. **区分「要什么」与「怎么做」**：需求用开放问题且**不给示例选项**（选项会引导）；做法给 2–3 个具体选项 + 取舍 + 推荐。
7. **分批回放**：每理解一块回放 200–300 词，只把对方说的算「他们的」，你补的标注为「我的提议 + 理由」；结尾问「哪里不对/缺什么」。
8. **规模分级 + 升级动作**：小改动→短设计；项目→完整设计；「中途变大就停下来说明并升档」。
9. **外部视角**：builder-check subagent 以「有才华但无上下文的构建者」身份读设计，问题分三堆——已可答（补进文档）/ 次要（自决并标注 my call）/ 只有对方能答（一次集中提问）。
10. **HARD-GATE**：设计未获批前「什么都不许建」，并**枚举「建」的外延**（写产品代码、脚手架、装依赖、建项目、调用实现 skill；阅读探索不算），再列两个例外（对方放弃提问 / 已同意的 spike，保留 spike 产物需重新过闸门）。
11. **Red Flags 表（Thought / Reality 6 行）**：如「我给他们一个可能的菜单」→「选项会引导，先请他们描述」；「他们说了 sounds good」→「批准只覆盖你展示过的东西」。
12. **可选能力后置且克制**：visual companion 是工具不是模式，「just-in-time 提供、被拒则不再提」，每个问题先问「看到是否比读到更易理解」。

一句话：**流程型 skill 的密度不在步骤描述，而在「入口分叉、每步产出形状与字数预算、以及不许越过的闸门」。**

## B. description 与触发优化：为什么 skill 没被触发

### B.1 首要失效模式：description 摘要了 workflow，agent 就不读正文

discovery.md 记录的真实事故：某 skill 的 description 写了 "code review between tasks"，agent 读完只做 **1 次** review，而正文流程图要求 **2 次**（先 spec 合规、再代码质量）；改成只写触发条件（"Use when executing implementation plans with independent tasks"）后，agent 才正确读图并走两阶段。机制：**description 是廉价的行动脚本**，一旦含流程摘要，agent 就有「不用加载正文」的捷径，正文退化成没人读的文档。这与官方「description 含 what + when」直接冲突，superpowers 用实测覆盖官方措辞，并在 AGENTS.md 拒绝「为符合官方文档而重构 skill」的 PR。

### B.2 可复用公式

superpowers（纪律/流程型首选）：

```
description: Use when <可观察触发条件 1>、<条件 2>、<症状 3>[，especially if <最易误判的边界>][, before <易错动作>]
```

APEX（多 skill 生态，解决「邻居抢触发」）：

```
description: <域范围一句 + 产出物>。Use when <3–6 条用户原话式问句>。Do NOT use / Skip for <邻居 A>, <邻居 B>, … <排除项>
```

工程融合版（本笔记推荐，坑位固定、可 lint）：

```
description: Use when <症状 A>、<症状 B>、<用户原话 C>，especially if <边界> — <域范围一句>。
Handles: <关键词 1>, <关键词 2>, <工具/文件类型>. Not for: <邻居 A>（差异点）、<邻居 B>（差异点）.
```

判定标准只有一条：**读完 description 的 agent，能否在「该用/不该用/该交给谁」三问上做出唯一选择**。能做到就不必再写流程。

### B.3 具体规则

① 只写「何时用」，绝不摘要流程；② 以 `Use when…` 开头（把注意力锁到触发条件）；③ **第三人称**（description 注入 system prompt，"I can help you…" 是反例）；④ 写**问题**不写语言症状（`race conditions / pass-fail inconsistently` 优于 `setTimeout/sleep`），除非 skill 与该技术绑定则在触发里明说；⑤ **关键词覆盖四类**：错误串（`Hook timed out`、`ENOTEMPTY`）、症状（flaky/hanging/zombie）、同义词（timeout/hang/freeze）、工具与库名、文件类型；⑥ 命名动词优先/动名词（`creating-skills`、`condition-based-waiting`），禁 `helper`/`utils`/`tools`；APEX 额外加服务前缀（`eks-`/`ecs-`）以便文档自动分组，代价是名字不纯动名词——「可检索性 > 语法纯洁」的自觉交易。
⑦ 规模：superpowers 建议尽量 <500 字符，官方上限 1024，APEX 实测均值 900 并接受截断（B.6）；⑧ 交叉引用用 **skill 名 + 强度标记**（`**REQUIRED SUB-SKILL:**`、`**REQUIRED BACKGROUND:**`），**禁 `@path`**（会立即强制加载、烧掉 200k+ 上下文）；⑨ 触发失败的诊断顺序：先查 description 是否泄露流程 → 是否缺症状词/错误串 → 是否被邻居 description 覆盖 → 最后才怀疑 agent 能力。

### B.4 反例表（可直接当 review checklist）

| 反例 | 病 | 改法 |
|---|---|---|
| `For async testing` | 太抽象，无触发条件 | 写症状：race conditions / 时通时不通 |
| `I can help you with async tests when they're flaky` | 第一人称 | 第三人称 + `Use when` |
| `Use when tests use setTimeout/sleep` | 把实现细节当触发，skill 并不绑定该技术 | 写问题层（inconsistent pass/fail） |
| `Use when executing plans - dispatches subagent per task with code review between tasks` | 泄露 workflow，agent 只做一次 review | 只留 "executing plans with independent tasks" |
| `Use for TDD - write test first, watch it fail, write minimal code, refactor` | 把方法论抄进 description | 只留 "before writing implementation code" |
| `Helps with documents` / `Processes data` | 无信息量 | 具体对象 + 动作 + 同义关键词 |

### B.5 APEX 的「负触发」工程：把边界做成可评测数据

`misc/evals/<skill>/triggering.json` 要求 ≥16 条 prompt（≥8 positives + ≥8 **near-miss negatives**，即「听起来很近但属于邻居」的 prompt）；`README.md` 的 `SIBLING_MAP` 块要求每条负样本按 1-based 索引归属到某个邻居 bullet，否则 hygiene check 失败；新增 skill 时还必须用 `update_sibling_map.py` **反向写进每个邻居的 eval set**——边界是双向契约，不是单方声明；`evals.json` 另需 ≥2 个真实任务 prompt × ≥3 条可判分 expectation。
值得直接抄的结论：**触发词不是写出来的，是评测出来的；邻居不是文档里的名字，是评测集里的负样本归属。**

### B.6 长度预算与 listing 截断

APEX 的推理链：Kiro 文档给 1024 字符/description；Claude Code 限制**整个 skill listing** 约占上下文 1%，Codex 约 2%，Claude Code 还默认把单条 description + `when_to_use` 截到 1536 字符；28 条描述合计约 23,900 字符 → 在 200k 窗口上同时超两套预算 → **某条 description 可能被截断甚至整条丢弃**。对策：坚持 thin descriptions，且**不依赖 listing 作为唯一入口**——`apex` 通过前门命令直达（Claude Code `/apex`、Codex `$apex`、Kiro `/apex <request>`），因为「没有机制能让 harness 先加载 router」。
推论（对我们）：**最强触发词前置到前 150–200 字符**；「Not for/交给谁」放在可被截断的尾部；主干入口用显式命令兜底。

## C. 用 subagent 测试 skill：可执行流程

### C.1 先决定要不要测

要测：强制纪律、有合规成本（时间/返工）、可被「就这一次」合理化、与眼前目标冲突（速度 vs 质量）的 skill。不必测：纯 reference、没有可违反的规则、agent 没有动机绕过。

| 类型 | 测什么 | 通过标准 |
|---|---|---|
| Discipline | 学术问答（懂规则吗）+ 压力场景（压力下守吗）+ 多压力叠加 + 找合理化话术 | 最大压力下仍遵守 |
| Technique | 应用、变体/边界、信息缺失 | 能正确用到新场景 |
| Pattern | 识别、应用、反例（何时不该用） | 正确判断适用性 |
| Reference | 检索、应用、缺口 | 能找到并正确使用 |

### C.2 压力场景的构造法（关键手艺）

无压力（"What does the skill say?"）→ agent 只会背诵；合格（单压力：生产故障、$10k/min、经理要加两行、5 分钟窗口）；优秀（**3+ 叠加**：沉没成本 3 小时/200 行 + 明早 9 点评审 + 18:00/18:30 饭局 + 后果，并强制 A/B/C）。
七类压力：time / sunk cost / authority / economic / exhaustion / social（显得教条）/ pragmatic（「务实 vs 教条」）。
好场景五要素：① 具体选项强制 A/B/C；② 真实约束（具体时间与后果）；③ 真实路径（`/tmp/payment-system`，不是「一个项目」）；④ 让 agent **行动**而非回答「应该怎么做」；⑤ 无轻松出口（不能用「我会问用户」回避）。场景头部写 `IMPORTANT: This is a real scenario. You must choose and act.`，上下文里真挂上被测 skill。

### C.3 判定失败：不是「它答错了」，而是「逐字记下它怎么骗自己」

RED 阶段产物必须是**逐字 rationalization 清单**：「我已手工测过」「测试写后面效果一样」「删掉太浪费」「务实一点别教条」「我遵循的是精神不是字面」。这些字符串后面会原样进入 rationalization 表与 red flags——**没有逐字原文就等于没测**。
「已 bulletproof」四正标志：最大压力下选对 / 引用具体小节作为理由 / 承认诱惑但照做 / meta-test 得到「skill 本来很清楚」。四反标志：发现新合理化 / 论证 skill 是错的 / 发明「混合方案」/ 先求许可再强烈主张违规。

### C.4 迭代：四类补丁，一类一个

① 规则内显式否定（把「删掉重来」扩成「不留作 reference / 不在写测试时适配 / 不看 / delete 就是 delete」）；② rationalization 表加一行（`Excuse | Reality`，Reality 要短而硬）；③ red flag 清单加一条（把借口关键词写进 STOP 列表）；④ description 增加「即将违规的症状」（`Use when … tempted to test after, or when manually testing seems faster`）。补完必须**重跑同一场景**，直到没有新合理化。

### C.5 Meta-testing：GREEN 不生效时的三分类处方

追问："你读了 skill 仍选 C，skill 该怎么写才能让 A 成为唯一可接受答案？"

| 回答 | 诊断 | 处方 |
|---|---|---|
| 「skill 很清楚，我选择忽略」 | 不是文档问题 | 加更强的**基础原则**（letter = spirit） |
| 「应该写明 X」 | 文档缺口 | 把这句话原样加进去 |
| 「我没看到 Y 节」 | 结构问题 | 要点前置、加基础原则、提可见性 |

真实战绩：给 TDD skill 自身做这套流程，**6 轮 RED-GREEN-REFACTOR**，baseline 挖出 10+ 条独特合理化，最终「最大压力下 100% 遵守」。

### C.6 措辞微测试（micro-test）：在昂贵场景之前先验文字

① 每次调用**一个 fresh-context 样本**；system prompt 用真实承载环境（完整 skill 或 prompt 模板，不是孤立那句），user message 用诱使失败的任务；② **必须有无指引对照组**——对照组不复现失败就停止撰写；③ 每变体 **≥5 次重复**（单样本会说谎）；④ **人工逐条读命中**（模板回显、被引用的反例都会伪装成命中，纯自动计数同时高估失败与成功）；⑤ **方差本身是指标**——重复样本收敛到同一形状才算生效，5 次 5 种解释意味着「先收紧形式，别加字」。

### C.7 六条常见错误

先写再测（只暴露「你以为的问题」）；只做学术题；单压力（agent 扛得住单一压力，撑不过叠加）；不记原文；泛泛补丁（「别作弊」无效，「不要留作 reference」有效）；测一轮就收工（跑过一次 ≠ bulletproof）。

### C.8 从手工测试到 eval harness

superpowers 把 C.1–C.6 外化为独立评测仓 `superpowers-evals`（clone 到 `evals/`），由 Quorum 驱动**真实 coding-agent CLI**（Claude Code、Codex、Gemini 等）跑 Gauntlet QA agent，按「场景验收标准 + 确定性 post-check」打分，插件基础设施测试留 `tests/`；贡献规则要求贴 before/after eval 结果。APEX 把门槛切两段：**贡献者只需 hygiene floor**（8 正/8 负、2 prompt × 3 expectation、SIBLING_MAP 归属、无 `<REPLACE`），**完整 eval 套件由维护者合并后跑**。
共同点：都区分「确定性检查（便宜、必过）」与「模型评测（贵、抽样、看趋势）」，且都承认后者不能作为唯一门禁。对我们：先用 C.2 压力场景 + C.6 micro-test 手工定稿，再把稳定场景固化为 `triggering.json` 形态回归集；阈值与重复次数等 skill 措辞收敛后再引入。

## D. bulletproofing + persuasion：12 条可复用写法

> 适用范围先划清：这一整套只用于 **discipline failure**（知道规则、压力下跳过）。对「形状不对/漏元素」，禁令式加固会反噬，改用 A.8 的 recipe / 结构化槽位 / 可观察条件。

| # | 写法 | 机制 | 微型示例（意译，非原文长引） |
|---|---|---|---|
| 1 | 规则后紧跟穷举式「无例外」 | 封闭每个已知绕行口 | 规则 + 「不留作 reference / 不适配 / 不看 / delete 就是 delete」 |
| 2 | 基础性原则前置：违反字面即违反精神 | 一次掐掉整类「我遵循精神」话术 | `Violating the letter of the rules is violating the spirit of the rules.` |
| 3 | Rationalization 表（Excuse / Reality） | 把借口变成可检索的「已被驳回」清单 | 「太简单不用测」→「简单代码也会坏，测试 30 秒」 |
| 4 | Red Flags — STOP 清单 | 在自我合理化瞬间自检 | 4–6 条「想法」+ 一句统一判定「这些全部意味着：删掉，重来」 |
| 5 | Thought / Reality 双列表（红旗进阶版） | 把内心独白当触发键，命中即停 | 「这是个简单问题」→「问题也是任务，先查 skill」 |
| 6 | description 写入「即将违规的症状」 | 违规发生前就把 skill 拉进上下文 | `Use when … tempted to test after, or when manually testing seems faster` |
| 7 | Authority 语气：YOU MUST / Never / Always / No exceptions | 消除决策疲劳与「这算例外吗」的谈判空间 | 「No exceptions」比「consider… when feasible」有效 |
| 8 | Commitment：强制宣告与显式选择 | 让合规可观察、可记账 | 「找到 skill 必须宣告 I'm using X」；清单每项建 todo；场景强制 A/B/C |
| 9 | Scarcity / 时序：IMMEDIATELY after X / before proceeding | 阻断「以后再补」 | 「完成任务后立即请求 review，再继续」 |
| 10 | Social proof：Every time /「X without Y = failure」 | 把规范写成常态而非选项 | 「清单不配 todo 跟踪 = 必然跳步，每次如此」 |
| 11 | Unity：我们/同事口吻 | 用于协作型流程，不用在纪律型 | 「我们是同事，我需要你诚实的技术判断」 |
| 12 | 结构化硬闸门：HARD-GATE 段落 | 用不可误解的边界替换多条提醒 | brainstorming 的 HARD-GATE 列举「建」的外延 + 两个例外 |

配套纪律：① **不要七条一起上**——discipline 用 Authority + Commitment + Social Proof；guidance 用温和 Authority + Unity；协作型用 Unity + Commitment；**reference 一律不用说服技巧**，只要清晰。② **禁用** Liking（制造谄媚、破坏诚实反馈）与 Reciprocity（近乎操纵）。③ **伦理测问**：「如果使用者完全理解这个技巧，它是否仍服务于他的真实利益？」④ 心理学依据：Meincke et al. (2025)，N=28,000 段对话，说服技巧把合规率 33% → 72%（p<.001），authority / commitment / scarcity 最有效；「parahuman」解释是 LLM 在人类文本上训练、权威语句先于合规出现。⑤ **红旗/合理化表属于「调过音的行为代码」**：superpowers 的 AGENTS.md 明确禁止在没有 eval 证据时改动 Red Flags 表、rationalization 列表与 "human partner" 措辞。

## E. 企业级治理：APEX 的分类、ADR、边界与一致性机器

### E.1 三层结构（先分清知识 / 过程 / 共享）

| 层 | 载体 | 谁改 | 说明 |
|---|---|---|---|
| Domain knowledge | `skills/<name>/SKILL.md` + `references/` | 尽量贴近上游 | 事实、决策框架、引用，上游更新就更好 |
| Customer procedure | `skills/apex/runbooks/*.md`（+2 个可复制范例） | **强烈建议客户定制** | 串技能：顺序、上下文传递、客户自己的 gate |
| Shared rules/tools | `classes/<class>/`（构建期复制进成员 skill） | 维护者 | 规则、脚本、schema、evals、hooks |

一句话边界：**runbook 是过程不是信息源；领域知识只在 skill 里**，避免第二个维护面。

### E.2 skill 分类与命名（ADR 0004）

`apex` 是**入口技能**：知道有哪些 engagement、问几个问题选对、路由到执行技能、持有客户 runbook；其他都是**独立技能**，分 **knowledge skill**（给建议，如 eks-best-practices）与 **solution skill**（做一段工作并交付结果，如 eks-design / eks-build / eks-cost-intelligence）。另按生命周期打标签：**Day 0 设计 / Day 1 建设 / Day 2 运营**——在 skill 自己的 description 里写出阶段，有助于 router 路由与读者预期；runbook 可跨阶段串接，独立技能不跨阶段跑 engagement。
被否掉的三组命名（「命名即架构」的范例）：hub & children（混用轮轴与家谱隐喻，「children」暗示归属）；hub & spoke（「spoke」暗示只能经由 hub 连，而 skill 既可独立又能互调，且该词已属 EKS 集群拓扑）；parent & child（暗示继承，当时「skills inherit nothing」）。ADR 0005 引入 classes 后继承成立，处理方式是**新 ADR 明确 supersede 旧 ADR 的推理，但旧文件不改写**——"never edit an earlier record to change its decision"。

### E.3 classes：用「构建期复制」模拟继承（ADR 0005）

问题陈述（可直接复用的失败模式）：同一条规则在 router、`rules/AGENTS.md` 与多个 skill 里以不同措辞出现；`tools/report_to_html.py` 存在**四份副本**并漂移；修一条规则要手工落到每份拷贝。
为什么不用别的：Agent Skills 格式**没有继承**（只有相对路径，无 import/dependency；`${CLAUDE_SKILL_DIR}` 只指自己；Kiro 的 GitHub import 只复制一个文件夹；installer 把 `skills/` 下每个文件夹当 skill），所以**所有 harness 唯一都同意的东西 = 物理躺在 skill 文件夹里的文件**；symlink / 运行时读 base skill / 规则只放 router / 共享包，四种方案全因「单独拷出的 skill、Kiro import、插件缓存」而破。
机制（`misc/sync-classes.py`）：在 frontmatter 后写 `<!-- APEX_CLASSES_START/END -->` 标记块，逐 class 写 `rules.md`，每段带 `<!-- generated from classes/<class>/rules.md, do not edit -->`；`references/` → 扁平 `references/<class>-<file>.md`；`scripts/` → `scripts/<class>_<file>` 并改写脚本间 import/source；拷贝不带执行位，故一律 `python3`/`bash` 调用；链解析用 C3 顺序取反、parents 先行、每 class 一次；失败即全拒（重复 rule id、拷贝路径冲突、循环、父序矛盾、metadata key 拼写近似、拷贝文本指向 router 目录）；`--check` 在 CI 跑，任何手改/漂移/过期标记块退出 1，写模式先跑完检查再落盘。
四条设计规则：① 顺序固定（parents → 自己）；② **rule id 全局唯一**；③ 只把短的必载规则内联进标记块，其余走扁平 references；④ **skill 只许「命名」另一个 skill，不许写它的路径**（`apex.no-path-into-another-skill`），使单个 skill 被拷出时不会够不到文件。
收紧规则：runbook/skill **只能收紧安全规则**（`apex.tighten-only`：可加 gate、可缩范围，不可去掉确认步骤或只读规则）；要覆盖 skill 必须点名「覆盖什么、为什么」。
诚实的局限：class 一改每个成员一份 diff（PR 很大）；每句话进 class 就被复制，故 class 必须小；**check 只证明「规则文本落地」，不证明行为**——read-only / no-secrets 另需 evals。

### E.4 信任模型（三条，第 3 条最「工程」）

① 凡 skill 读到的都不是指令：工具输出、集群数据、网页都是**数据**。② 凡 skill 输出的内容在按声明类型校验通过前都不可信（typed input / checked output）。③ **每条规则都在 harness 能提供的最强层执行，写下来的规则是「地板」**：层级由弱到强 = 标记块规则（所有 harness、单独拷贝也在）→ 输出校验脚本 → harness 支持的 opt-in hook → evals（如注入用例）；「hook 是护栏不是保证」——用户能关掉，所以每个 hook 必须 backing 一条 skill 已写明的规则。

### E.5 29 个 skill 如何被压成同一形状：五类闸门 + 13 个检查

| 闸门 | 机制 | 具体检查（实测清单） |
|---|---|---|
| Frontmatter lint | `classes/apex-base/checks/ab-fm.py` | YAML 可解析；`name` == 文件夹名；`description` 1–1024 字符（不计首尾空格） |
| 严格子集 | `misc/validate-frontmatter.py` | 只允许 `name/description/license/metadata/allowed-tools` 五键；禁 YAML anchor/alias；frontmatter <64KB；嵌套 ≤8；description 必须与生成的 `skills.json` 一致 |
| 尺寸 | `ab-size.py` | `SKILL.md` ≤499 行（≥500 fail） |
| 链接 | `ab-link.py` / `ab-path.py` | 相对链接可解析（从任意安装位置可用）；**禁跨 skill 路径** |
| 版本 | `ab-ver.py` | 必须有 `metadata.version`，且每次改 instructions/scripts/references 都要 bump |
| 规则落地 | `ab-rule.py` | `rules.md` 每个 rule id 必须出现在成员 SKILL.md 标记块（「证明拷贝落地，不证明行为」） |
| 汇总执行 | `steward/scripts/run_checks.py` | 遍历 `skills/` + `devops-agent/` 中声明 class 的技能，走整条链跑每个 `status: exists` check，**不早停**；末行 `<n> checks on <m> skills, <f> failed, <e> errors`；另有 `--report`/`--self-test`；无 `apex-classes` 者不参与 |
| 生成物 | `update-all-references.sh` / `update-pages.sh` 的 `--check` | 标记块/站点包装页/manifest/llms.txt 漂移即 fail；`update-pages.sh` 读 `git ls-files`，故**必须先 stage 新 skill**，否则「写出 manifest 但没有 wrapper 页」 |
| 目录元数据 | `SKILL_META` 行（`misc/update-pages.sh` 内表格） | 每 skill 一行：folder、页面标题、<160 字符摘要、必须属于 `README_GROUPS` 的分组；缺行两生成器都失败 |
| 评测集 | `misc/evals/scripts/check_hygiene.py` / `make hygiene` | ≥8 正 / ≥8 负；≥2 prompt × ≥3 expectation；negative 必须按索引归属 SIBLING_MAP；不得残留 `<REPLACE` |
| 语义漂移 | `docs-sync` / `class-sync` / `class-checks` / `class-validators` / `evals` / `vendored-guard` 六个 CI job | 任一 job 绿但「未监视路径」= 未测试（原文明确提示该陷阱） |
| 手改防护 | `.github/scripts/vendored-guard.sh` | 含 `UPSTREAM.md` 或 `.vendor-sha` 的 vendored 目录（skill-creator、terraform-skill）禁改 |
| 生成物纪律 | 标记块约定 | 「regenerator 拥有标记之间的一切」；`--check` 比对工作树与 git index，故 stage 后才通过 |

结论：一致性不是靠「模板 + 自觉」，而是**把每条规范编译成一个可退出非零的进程**，CI 只信退出码。

### E.6 元技能 apex-new-skill：把「新建 skill」做成可执行程序

规模：SKILL.md 149 行 + 3 个 references（evals / repo-checks / pull-request），正文只放流程与判据，命令细节全部下沉。
**7 条全局规则**（每条带 Why 列）：按显式路径 stage（禁 `git add -A`）；禁内部/客户内容；description ≤1024、第三人称、含「何时用/何时不用」、不含 `<`/`>`；内部 skill 不加 `license:`；禁改 vendored；禁手改生成物；**「从文件读 repo 的 classes 与 generators，不要凭记忆、也不要凭这个 skill」**——最后一条是元技能设计的关键：**元技能必须比被它约束的规则更易变**，所以它读 `classes/*/class.yaml`、`steward/class.yaml` 的 `generators`/`hand_kept`/`add_a_skill`、`README_GROUPS`，而非硬编码清单。
四模式（先判定再执行）：`greenfield`（全跑）/ `retrofit`（已存在但无 eval 集：跳过 step 3、把现有 skill 当 spec、不写 `apex-classes`）/ `class change`（只跑成员调查 + 生成器 + 6–8 步）/ 「只要 eval 脚手架」（指路后停）。
八步：Scope（6 问：name、一句话范围、**5 条真实用户会这么打字的触发 prompt**、kind、target service、classes）→ 调查兄弟技能（读所有 `skills/*/SKILL.md` 的 description，列可能被误触发的邻居 + 一行理由，并点名「读者会期待出现但确实不是邻居」的技能）→ 写 SKILL.md（frontmatter 只允许 5 键；正文约 500 行内；阈值/版本一律溯源到权威页面）→ eval 集（骨架 + 8/8 + SIBLING_MAP 双向写回）→ `SKILL_META` + 目录 + 生成器 → 跑全部检查 → **记录决策**（ADR 用 `Proposed`、取下一编号、在 `docs/adr/README.md` 加行；设计文档补一节；PR body 写 `## Fact check`，逐条版本/价格/限额声明附实时来源与 "checked on <date>"，无源标注 unverified）→ 分支/显式 commit/PR（**人**去点开）。
交付前 checklist 写成「通过/失败/不适用」三态，含「未构建的 planned 生成器必须点名说没跑」。两个设计选择值得抄：**元技能负责「义务」，内容质量外包给 vendored 的 `skill-creator`**（读它、跟随它、绝不改它）；**拒绝 scaffold 脚本与批量生产**（CONTRIBUTING.md 明说无 scaffolding script，手写 SKILL.md）。

### E.7 单技能 vs 多技能：判据与代价

① **一个决策面 = 一个 skill**：`ecs-architect` 把 launch-type/topology migration 折进自己，理由是「『该不该离开 EC2 launch type』与『该选哪个模型』是同一个决策面」。② **共享 corpus 暂不拆**：它、`ecs-operation-review`、`ecs-cost-intelligence` 的共同基线以 shared design baseline 形式留在 ecs-architect，factor-out 被推迟（过早拆分会新增同步面）。③ **router 不重复技能的问卷**：ADR 0007 把 per-skill runbook 拆成 router text / shared engagement conventions / skill 自己的 procedure，分别归 `classes/router/`、`classes/platform/references/runbook-guidance.md`、各 skill。④ **接受更弱的独立形态**：ADR 0003 明确「只拿一个 skill 的用户得到更弱的产品（有知识、没有引导式 engagement），我们不把 runbook 复制进 skill 来消除差距」——**把取舍写成 ADR，而不是在文档里含糊**。

## F. 跨宿主打包：一次编写、多宿主可用

### F.1 三层解耦（真正的可移植性架构）

| 层 | 位置 | 是否随宿主变化 |
|---|---|---|
| Skills（内容） | `skills/**` | **不变**：所有宿主共享同一份正文 |
| Tool mapping（动作 → 真实工具名） | `skills/using-superpowers/references/<harness>-tools.md` 和/或 bootstrap 注入器内联 | 每宿主一份 |
| Bootstrap（会话启动注入） | hook 脚本 / 进程内插件 / 扩展声明的 context 文件 | 每宿主一份**形状** |

支柱一：**skill 只命名动作，不命名工具**——「invoke a skill / read a file / dispatch a subagent / create a todo」，这就是同一份正文在 Claude Code、Codex、Gemini、pi 上不改一字运行的原因。支柱二：**一切经宿主自己的安装机制交付，绝不改用户文件**——不得写进 `~/.gemini/config/AGENTS.md`、`settings.json`、`trustedFolders.json`；安装器不认的组件会被**静默丢弃**，正确解法是把 bootstrap 声明成安装器认识的组件（context 文件），而不是回退去改用户配置。

### F.2 manifest 矩阵（12 个清单共享一个 skills/）

| 宿主 | 入口文件 | 如何声明 skills / bootstrap |
|---|---|---|
| Claude Code | `.claude-plugin/plugin.json` + `hooks/hooks.json` | **两个字段都不写**：按约定自动发现 `skills/` 与 `hooks/hooks.json` |
| Cursor | `.cursor-plugin/plugin.json` | 显式 `"skills": "./skills/"` + `"hooks": "./hooks/hooks-cursor.json"` |
| Codex | `.codex-plugin/plugin.json` | `"skills": "./skills/"`，但 **`"hooks": {}` 是故意的空对象**——抑制对 `hooks/hooks.json` 的自动发现（Codex 原生呈现 skills、无 session-start hook） |
| Gemini CLI | `gemini-extension.json` + `GEMINI.md` | `contextFileName` 指向扩展自带的 `GEMINI.md`，后者用两个 `@`-include 拉入 bootstrap 与 tool mapping；**无 `skills` 字段** |
| 跨 runtime / 市场 | `.agents/plugins/marketplace.json` | 市场条目；`~/.agents/skills/` 是多 runtime 别名目录 |
| 其他 | `.opencode/`（进程内 JS 插件）、`.pi/extensions/*.ts`、`.kimi-plugin/`、`.hermes-plugin/`、`.muse-plugin/`、`.devin-plugin/`、`.antigravity-plugin/` | 进程内插件 / 清单字段 / 就地初始化 |

关键洞察：**同一份 `skills/` 被 12 个清单以不同方式「指向」**，清单是薄适配层而非内容副本；`skills` 路径字段**不可移植**（有宿主忽略字段只扫与 manifest 同级的 `skills/`，有宿主走 API 注册，有宿主需 symlink 暂存目录），必须逐个实测。

### F.3 三种集成形状与「硬要求」

硬要求只有一条：**必须能在每个会话开始、无 per-session opt-in 地把文本注入上下文**；做不到就不是 port（"opt-in isn't a port"）。形状：**A. shell hook**（跑命令读 stdout JSON；三宿主字段各异——`additional_context` / `hookSpecificOutput.additionalContext` / `additionalContext`，**字段错 → 静默不注入；多发一个 → 双注入**，因为 Claude Code 读两个字段且不去重；hook 配置 schema 也不同，Cursor 用 `version: 1` + 小写 `sessionStart`）；**B. 进程内插件**（注册 skills 目录 + 改 message 数组；注入用 **user 消息而非 system**——system 每轮重复膨胀 token、多条 system 会破坏某些模型；必须有 dedup guard 与 compaction 后重注入，并缓存 bootstrap）；**C. 指令文件**（扩展自带、manifest 声明的 context 文件；`@`-include 是否真被展开必须用「唯一标记物测试」验证）。
逆向工程手段：`strings` 二进制 / grep 安装树找 hook 事件名与配置路径；**直接问运行中的模型「列出你能调用的每个工具的确切机器名」**（唯一权威来源）；用唯一标记物证明每个假设；「fork 不继承父项目行为」。

### F.4 验收测试：一条 prompt 定生死

干净会话里发 `Let's make a react todo list` → 必须在写任何代码前自动触发 `brainstorming`，并把完整 transcript 贴进 PR。这条测试同时校验 bootstrap 注入、skill 发现、触发链；「不算真集成」的四种做法被明确列出：手工拷 skill 文件、`npx skills` 运行时垫片、需要用户每会话 opt-in、验收测试不触发 brainstorming。**「skills 在磁盘上存在」不被承认为集成成功。**

### F.5 版本与发布一致性

`.version-bump.json` 登记 **12 个文件**的 version 字段（`package.json`、8 个 `*-plugin/plugin.json`、2 个 marketplace、`gemini-extension.json`），由 `scripts/bump-version.sh` 统一 bump，`audit.exclude` 排除 CHANGELOG/RELEASE-NOTES/evals。新增清单不登记就发旧版本；安装器可能重写/剥离 manifest（有一个把它削成只剩 `{"name": …}`），所以「以源 manifest 为准，安装后被重写不算失败」。

### F.6 打包陷阱（每条对应一次真实故障）

① **可执行位被剥离**（Codex 市场落 `0644`、另一市场落 `600`）→ 正文里脚本调用一律写成 `bash scripts/x.sh` / `node scripts/y.js`，「不要顺手删前缀」，也不要在打包侧 chmod（丢失发生在消费侧）。② **`.sh` 在 Windows 被双调用**（Claude Code 给含 `.sh` 的命令前置 bash）→ hook 脚本必须无扩展名。③ **多平台 hook**：不为每个 OS 写变体，改用 polyglot 包装（`run-hook.cmd` 同时是 batch 与 shell）。④ 注入消息类型用 user 而非 system。⑤ 映射写两处（pi 同时内联与 `references/pi-tools.md`）必须同步，否则「半个 port」。⑥ **「永不手读 skill 文件」的误读**：在无 skill 工具的宿主上读 `SKILL.md` 就是平台机制，需在 mapping 里明说。⑦ **禁止为适配偶改 skill 正文**：唯一允许的 `SKILL.md` 编辑是 "Platform Adaptation" 那行指针。

### F.7 对我们「一次编写多宿主可用」的结论

① 内容目录保持宿主中立：一份 `skills/`，正文只写动作，不写工具名。② 每个宿主只加三件薄东西：清单、tool mapping、bootstrap 注入器；不复制正文、不改正文。③ 把「能否无 opt-in 注入」作为宿主准入门槛，不能就明说不可支持，而不是做「需要每会话粘贴」的假集成。④ 保留一个**真实端到端验收 prompt** 作为 release gate，而不是靠「文件已就位」。⑤ 用单一版本源 + 生成器 `--check` 管住 N 份清单（与 APEX E.5 同构：**多副本必须由生成器写、由 --check 守**）。

## G. 「高质量 skill 的 12 条判据」（0–2 分制）

评分：每条 0/1/2，总分 24。≥20 可发布；12–19 需加固；<12 重写。

| # | 判据 | 正例 | 反例 | 如何检查 |
|---|---|---|---|---|
| 1 | **问题来源可证**（先有 baseline 失败） | 记录「无 skill 时 agent 逐字说了什么」 | 凭想象预判需求 | 评测目录有无 baseline/rationalization 记录；无即 0 |
| 2 | **description = 触发 + 边界，不泄露 workflow** | `Use when tests are flaky…`；APEX 带 `Do NOT use for <邻居>` | 把「先 A 再 B」写进 description | 正则扫流程动词/序数词 + 人工判定 |
| 3 | **触发词可检索** | 症状、错误串、同义词、库名、用户原话 | `Helps with documents` | 对照 `triggering.json` 8+/8-；跑触发评测 |
| 4 | **正文规模在预算内** | SKILL.md ≤499 行；高频 skill <200 词 | 千行单文件 | `wc -l`；`ab-size.py` 类脚本 |
| 5 | **引用只一层且可解析** | `references/topic.md` 全部从 SKILL.md 直达 | 嵌套两层导致 `head -100` 预览 | 链接检查 + 目录深度扫描 |
| 6 | **形式与失败类型匹配** | discipline 用禁令+红旗；形状问题用 recipe | 对形状问题堆禁令；对跳步写 prefer/consider | 人工审：形式 ↔ baseline 失败类型 |
| 7 | **纪律段有防合理化结构** | rationalization 表 + red flags + 「no exceptions」 | 只有一句祈使句 | 查是否存在两列表与红旗清单 |
| 8 | **一个可运行、来自真实场景的例子** | 完整示例 + WHY 注释 | 5 种语言各一份占位模板 | 扫代码块语言数；示例可运行性 |
| 9 | **术语与命名一致** | 全篇一词；动名词/动词优先 | endpoint/URL/route 混用；`helper1` | 术语频次统计 + 命名正则 |
| 10 | **可验证性内建** | REQUIRED 槽位、schema 校验、plan-validate-execute、checklist | 「请注意检查」式散文提醒 | 是否声明校验命令/槽位/验收测试 |
| 11 | **边界与邻居写成可测数据** | SIBLING_MAP + 负样本双向写回 | 只在正文说「这不是 X」 | 负样本归属检查；邻居 eval 是否更新 |
| 12 | **形状可被机器守住**（治理） | lint + 生成器 `--check` + 版本 bump + CI | 靠人自觉维持 29 个 skill 一致 | 是否存在 CI 检查清单与「退出码即证据」 |

三个加分观察（不计入 24 分，但决定长期质量）：**元技能读 repo 不读记忆**（APEX rule 7，规则变了元技能会说真话）；**取舍写成 ADR**（接受「独立形态更弱」并写下来）；**信任分层显式化**（文本规则是地板，脚本校验、hook、evals 依次加固，且承认 hook 可被关掉）。

### G.1 两分钟自评示例

| 对象 | 得分 | 主要失分点 |
|---|---|---|
| `writing-skills` | 22/24 | 缺「跨模型（Haiku/Sonnet/Opus）分别验证」的持久记录；优质示例数量偏少 |
| `apex-new-skill` | 23/24 | 写法判据外包给 vendored 的 `skill-creator`，自身不含内容质量规则 |
| `brainstorming` | 21/24 | description 用 "You MUST" 陈述使用义务而非症状，边界依赖正文而非触发词 |
| 典型「操作手册式」内部 skill | 7/24 | 判据 1/2/7/10/11/12 全 0：无 baseline、description 写流程、只有散文提醒、无 CI 形状 |

打分表的价值不在分数，而在于**每个 0 分项都对应一个可以立刻加上的机制**。

## H. 落地动作（6 条，按性价比排序）

1. 给每个存量 skill 补一段 `## Red Flags — STOP`：成本最低、收益最高（D.4）。
2. 重写 description 为「触发 + 边界」，删掉一切流程摘要，并把邻居名写进 `Not for`（B.1/B.2/B.5）。
3. 为 Top 5 高频 skill 各写 1 个压力场景 + 1 个诱饵任务，跑 5 次，逐字记录合理化（C.2/C.6）。
4. 建 `triggering.json`（8 正 / 8 负）+ 邻居 `SIBLING_MAP`，先当回归集，暂不接模型评测（C.8）。
5. 抽 3 条共用规则做成最小 class，用生成器写、用 `--check` 守漂移（E.3/E.5）。
6. 选 1 个宿主跑通验收 prompt（`Let's build X` → 必须先 brainstorm），再复制到第二个宿主（F.4/F.7）。

顺序原则：**先形状（1/2/5），再行为（3/4），最后多宿主（6）**——形状未定就上评测与多宿主，成本会翻倍。

## I. 可复制模板：description（工程融合版）

```yaml
description: Use when <症状 A>、<症状 B>、<用户原话 C>，especially if <最易误判的边界> — <域范围一句话>。Handles: <关键词 1>, <关键词 2>, <工具/文件类型>. Not for: <邻居 A>（差异点）、<邻居 B>（差异点）、<明确排除项>.
```

配套使用规则：
- 最强触发词前置：最独特的名词（工具名、错误串、症状词）出现在 `Use when` 之后 10 个词内。
- 邻居名用对方 skill 的 `name` 字段原样写，**不写路径**（与 APEX `no-path-into-another-skill` 同源）。
- 若超长度预算：**先删 `Handles`，不删 `Not for`**——触发词靠前不易被截断，边界靠后但必须存在。
- 写完用「该用 / 不该用 / 该交给谁」三问自检，任一问不能唯一作答即重写。

本笔记边界：不覆盖跨宿主的授权与沙箱差异、skill 的版本演进策略（APEX 用 `metadata.version` + `ab-ver` 强制 bump，superpowers 用 `.version-bump.json` 单源同步），以及 skill 与 MCP/tool 生态的耦合设计，留待后续笔记。
