# 01 · Agent Skills 核心结构分析：官方语料里「怎么写 SKILL.md」

> 语料：`skills-mcp-lab/01-corpus/skills/anthropics-skills`（Anthropic 官方 skills 仓库镜像）
> 精读范围：20 个 `SKILL.md`（19 个真实 skill + `template/`）、`skill-creator/` 的 SKILL.md + references/schemas.md + agents/{grader,comparator,analyzer}.md + scripts/{quick_validate,package_skill,run_eval,improve_description}.py、`README.md`、`.claude-plugin/marketplace.json`
> 口径说明：`spec/agent-skills-spec.md` 现在只有 3 行，正文已迁到 `https://agentskills.io/specification`（本机无外网，未能取回）。因此下文「硬约束」一律以**仓库内可执行代码 + 官方叙述**为准，并标出处。字符数、行数为脚本实测（`read_text()` 归一化换行后计）；description 长度为 YAML 解析后的真实长度（含 `>`/`|-` block scalar）。

---

## 结论速览（先给 5 条）

1. **三段分工**：触发靠 `description`（唯一常驻、1024 字符上限）；判断靠 SKILL.md 正文（<500 行）；正确性靠 `scripts/`（可执行而不入上下文）。三者各有独立的硬约束与写法，混着写必然出问题。
2. **最硬的格式约束是 description ≤1024 字符**。实测把 `quick_validate.py` 的规则等价复刻跑全语料：19 PASS / 1 FAIL —— 挂掉的正是官方自己的 `claude-api`（1068 字符）。这条比任何"写得好不好"都更早生效（超限会被截断）。
3. **最容易被忽略的三条软约束**：正文 `<500 lines ideal`；`>300 lines` 的 reference 必须带 TOC；`All "when to use" info goes here, not in the body.`（skill-creator L96、L98、L67）。
4. **官方方法论的主轴不是"写文档"，是闭环**：真实 prompt → with/without 同回合双跑 → 脚本判分 + 人看 viewer → 按 feedback 重写 → 新 iteration → 扩量（skill-creator L10-30）。
5. **创意类与工具类的写法是两种范式**：工具类=路由表+gotchas+验证命令；创意类=身份设定+反面默认值清单+两遍法（plan → 对照 brief 复核 → 构建 → 自评）。

---

## 0. 样本总表（实测）

| skill | 主文件字节 | 行数 | description 字符 | 资源子目录 | 类型 |
|---|---|---|---|---|---|
| skill-creator | 33653 | 485 | 319 | agents/ assets/ eval-viewer/ references/ scripts/ | 元技能（造 skill） |
| claude-api | 115620 | 640 | 1068 | 9 个语言目录 + shared/ | 巨型路由型参考 |
| pptx | 28636 | 271 | 738 | scripts/ | 文档生产线 |
| docx | 7580 | 92 | 835 | scripts/ | 文档生产线 |
| xlsx | 9874 | 104 | 950 | scripts/ | 文档生产线 |
| pdf | 8372 | 314 | 437 | scripts/ + FORMS.md + REFERENCE.md | 文档生产线 |
| mcp-builder | 11381 | 252 | 277 | reference/ scripts/ | 工程流程 |
| webapp-testing | 4008 | 96 | 204 | scripts/ examples/ | 工具型 |
| frontend-design | 9461 | 71 | 204 | — | 创意/审美 |
| canvas-design | 12066 | 130 | 289 | canvas-fonts/ | 创意/审美 |
| algorithmic-art | 20141 | 405 | 324 | templates/ | 创意/审美 |
| web-artifacts-builder | 3160 | 74 | 288 | scripts/ | 工具型 |
| internal-comms | 1543 | 32 | 329 | examples/ | 内容生产 |
| doc-coauthoring | 16190 | 375 | 428 | — | 流程型（纯对话） |
| theme-factory | 3183 | 59 | 262 | themes/ + showcase pdf | 资源挑选型 |
| brand-guidelines | 2308 | 73 | 236 | — | 规范型 |
| slack-gif-creator | 8095 | 254 | 227 | core/ + requirements.txt | 代码库型 |
| academy-guide | 7902 | 147 | 992 | — | 行为/推荐型 |
| discernment-nudge | 10801 | 209 | 983 | — | 行为注入型 |
| template | 146 | 6 | 68 | — | 模板 |

读法结论：**主文件体量不跟 skill 复杂度成正比，只跟「必须在上下文里一次说完的信息量」成正比**。docx（92 行）比 pdf（314 行）更短，因为 docx 把重活压给了 `scripts/`；claude-api（640 行 / 115 KB）是唯一超限样本，它用「Reading Guide 按需跳读」换「主文件常驻」。

---

## A. 格式硬约束（可执行验证的部分）

### A1 frontmatter 白名单（唯一权威：`scripts/quick_validate.py` L42）

> `ALLOWED_PROPERTIES = {'name', 'description', 'license', 'allowed-tools', 'metadata', 'compatibility'}`

- 不在白名单的键 → 直接 FAIL：`Unexpected key(s) in SKILL.md frontmatter: ... Allowed properties are: ...`（L45-50）。这意味着**自定义字段一律不许加在顶层**，要加就塞进 `metadata`（校验时 `metadata` 的子键不做检查，L44 注释 `excluding nested keys under metadata`）。
- 必填仅 2 个：`name`、`description`（L53-56）；`license`、`allowed-tools`、`metadata`、`compatibility` 全部可选。
- 实测本仓库 20 个样本文档：17 个用了 `license`（值统一是 `Complete terms in LICENSE.txt`，正文靠目录里的 LICENSE.txt）、3 个没用（`doc-coauthoring`、`skill-creator`、`template`）；**`allowed-tools` / `metadata` / `compatibility` 出现 0 次**——官方示例集体不用，说明这几个字段是给特殊场景的，不是标配。

### A2 结构形态（`quick_validate.py` L23-L39）

- 文件首字符必须是 `---`：`content.startswith('---')` 否则 `No YAML frontmatter found`。**存 UTF-8 且不要 BOM**（带 BOM 时首字符不是 `-`，直接判失败）。
- 前导块用正则 `^---\n(.*?)\n---` 抽取 → 必须有闭合的 `---` 行；YAML 必须是 dict（`Frontmatter must be a YAML dictionary`）。
- 换行符不敏感：`read_text()` 会做通用换行归一化，实测语料全是 CRLF 仍能通过，所以不必强求 LF。
- 值里含 `: `、`#`、引号时按 YAML 规则转义：样本里 `docx/xlsx/pptx` 用双引号包整段（`description: "Use this skill ..."`），`claude-api` 用 `|-`、`academy-guide`/`discernment-nudge` 用 `>` block scalar 写多行。

### A3 命名规范（L59-L71）

| 规则 | 原文/实现 | 备注 |
|---|---|---|
| 字符集 | `^[a-z0-9-]+$` | 只允许小写字母、数字、连字符（kebab-case） |
| 连字符 | 不得以 `-` 开头/结尾，不得出现 `--` | `name cannot start/end with hyphen or contain consecutive hyphens` |
| 长度 | `len(name) > 64` → FAIL | 注释写明 "max 64 characters per spec" |
| 与目录同名 | 校验器不检查，但 `package_skill.py` 用**目录名**生成 `{skill_name}.skill`（L80、L87） | 实测 19/19 真实 skill 的 `name` == 目录名；只有 `template/SKILL.md` 里写的是 `template-skill`（占位符，属故意不一致） |

### A4 长度硬上限

| 字段 | 上限 | 出处 | 实测样本 |
|---|---|---|---|
| `name` | 64 字符 | quick_validate.py L70-71 | 最长 `web-artifacts-builder` 21 |
| `description` | 1024 字符 | quick_validate.py L83-84 | 最长 claude-api **1068（会 FAIL）** |
| `description` | 不得含 `<` 或 `>` | quick_validate.py L80-81 | 全样本无违规 |
| `compatibility` | 500 字符 | quick_validate.py L91-92 | 0 个样本使用 |
| SKILL.md 正文 | `<500 lines ideal`；"Keep SKILL.md under 500 lines" | skill-creator/SKILL.md L90、L96 | 19 个真实样本里 18 个 <500 行，claude-api 640 行是唯一例外 |

> 把校验器等价复刻后跑全语料：**19 PASS / 1 FAIL**（claude-api 的 description 1068 > 1024）。这条不是"官方也会违规"的证据，而是**最硬的约束就是 1024 字符**——它比"写得好不好"更早决定成败（超限会被截断）。另外该断言在 `improve_description.py` L132 被复述："There is a hard limit of 1024 characters — descriptions over that will be truncated"。

### A5 目录约定（`skill-creator/SKILL.md` L75-84 的 Anatomy）

```
skill-name/
├── SKILL.md (required)
│   ├── YAML frontmatter (name, description required)
│   └── Markdown instructions
└── Bundled Resources (optional)
    ├── scripts/    - Executable code for deterministic/repetitive tasks
    ├── references/ - Docs loaded into context as needed
    └── assets/     - Files used in output (templates, icons, fonts)
```

官方三类目录的**用途差异是语义性的**，别混用：

- `scripts/`：**确定性/重复性任务的可执行代码**，存在的意义是"不进入上下文也能运行"（L91 `scripts can execute without loading`）。19 个真实样本里 8 个带 `scripts/`（docx、xlsx、pptx、pdf、mcp-builder、webapp-testing、web-artifacts-builder、skill-creator）。
- `references/`：**按需读入上下文的文档**。`references/` 是官方推荐名，但样本有同义变体：mcp-builder 用 `reference/`、pdf 用根目录 `REFERENCE.md` + `FORMS.md`、internal-comms 用 `examples/`、algorithmic-art 用 `templates/`、theme-factory 用 `themes/`、slack-gif-creator 用 `core/`。**名字可以变，"按需读"的语义不能变**。
- `assets/`：**要放进产出物里的文件**（模板、图标、字体）。样本：skill-creator `assets/eval_review.html`、canvas-design `canvas-fonts/`、algorithmic-art `templates/viewer.html`（"REQUIRED STARTING POINT"）。
- 额外约定：`evals/` 放在 skill 根目录，**打包时被排除**（`package_skill.py` L24 `ROOT_EXCLUDE_DIRS = {"evals"}`，且只在根层排除）。

### A6 打包规则（`package_skill.py`）

- `.skill` 就是一个 zip：`zipfile.ZipFile(..., 'w', ZIP_DEFLATED)`，arcname 取**父目录相对路径**（压缩包内含 `skill-name/...` 一层，L96）。
- 打包前强制先跑 `validate_skill()`，不通过直接拒绝（L72-77）。
- 排除清单：`__pycache__`、`node_modules`、`*.pyc`、`.DS_Store`（L20-22）、根层 `evals/`（L24）。
- 文件名由**目录名**决定：`output_path / f"{skill_name}.skill"`（L87）；输出目录默认当前目录，可传第二参数。

### A7 仓库级组织（README.md + marketplace.json）

- 一个 skill 一个自包含目录，入口固定 `SKILL.md`（README L18）；`README.md` 明确"前端只有两个字段"：
  > `name` - A unique identifier for your skill (lowercase, hyphens for spaces)
  > `description` - A complete description of what the skill does and when to use it（README L86-88）
- 分发靠 plugin bundle：`.claude-plugin/marketplace.json` 把 skill 目录分组（`document-skills` 4 个 / `example-skills` 12 个 / 单 skill bundle），`source: "./"` + `skills: [...]` 列表。**目录结构不变，分组只改清单**。
- `template/SKILL.md` 全文 6 行：只有 `name: template-skill` + `description: Replace with description of the skill and when Claude should use it.` + `# Insert instructions below`。官方模板刻意极简 = 正文结构不靠脚手架，靠写作规范。

---

## B. description 的写法（触发率的唯一杠杆）

### B1 实测长度分布（n=19，不含 template）

- 均值 **473** 字符 / 中位数 **322** 字符；分布：≤250 有 4 个、251-400 有 7 个、401-600 有 2 个、601-900 有 2 个、901-1100 有 4 个。
- 官方**建议**区间（`improve_description.py` L132）："should not be more than about **100-200 words**, even if that comes at the cost of accuracy"，硬上限 1024 字符。
- 两个流派并存：**短句派**（200-330 字符，如 frontend-design / webapp-testing / mcp-builder）与**清单派**（700-1000 字符，如 docx / xlsx / academy-guide / discernment-nudge）。清单派全在"容易误触发/容易不触发"的高风险场景里。

### B2 句式结构（四段式，样本可验证）

1. **做什么**（能力域，一句话）：`Toolkit for interacting with and testing local web applications using Playwright.`
2. **何时用**（触发条件，条件从句）：`Use this skill whenever the user wants to ...`
3. **触发线索**（具体词/文件类型/用户原话）：`Triggers include: any mention of 'Word doc', 'word document', '.docx' ...`
4. **负向边界**（明确不触发的邻域）：`Do NOT use for PDFs, spreadsheets, Google Docs, or general coding tasks unrelated to document generation.`

实测计数（19 个真实 skill）：14 个含显式 `Use this skill / Use when / Use it when / Use for` 句式；再加 claude-api（`TRIGGER — ... whenever`）与 discernment-nudge（`invoke this skill BEFORE ...`）共 **16/19**；仅 3 个（theme-factory、webapp-testing、frontend-design）没有触发句，属于"弱触发"样本，可视为反例。

### B3 是否用 "Use when" / "Triggers"

- 字面 `Use when` / `Use this skill when(ever)`：14 个；其中 `Use this skill whenever` 是最高频开头（docx、pdf）。
- 显式触发标签出现 5 次，形式各异：`Triggers include:`（docx）、`Trigger whenever`（pptx）、`Trigger when user mentions`（doc-coauthoring）、`Trigger on:`（academy-guide）、`TRIGGER —`（claude-api）。
- **反向触发（SKIP/Do NOT）出现 6 次**：docx（`Do NOT use for PDFs...`）、xlsx（`Do NOT trigger when the primary deliverable is ...`）、web-artifacts-builder（`not for simple single-file HTML/JSX artifacts`）、academy-guide（`not when they are mid-task and just want the task done`）、discernment-nudge（`Skip it when ...`）、claude-api（`SKIP only when another provider is being worked on (overrides all triggers)`）。**边界比能力更能决定触发精度。**

### B4 是否包含具体用户措辞

**是，而且是高质量 description 的显著特征（7/19）**：docx 引 `'Word doc'`、`.docx`；pptx 引 `"deck," "slides," "presentation,"`；xlsx 引 `"the xlsx in my downloads"`；slack-gif-creator 引 `"make me a GIF of X doing Y for Slack"`；academy-guide 引 `"how do I"`, `"teach me"`；claude-api 直接列代码标识符 `import openai`、`@anthropic-ai`、`claude-*`。理由见 `improve_description.py` L136：description 要"focus on the user's intent, what they are trying to achieve"。

### B5 三段「最佳原文」（可直接当模板）

**① xlsx（950 字符，覆盖最全：能力域 + 输入输出判据 + 口语触发 + 交付物类型 + 四重否定）**
> "Use this skill any time a spreadsheet file is the primary input or output. This means any task where the user wants to: open, read, edit, or fix an existing .xlsx, .xlsm, .xltx, .csv, or .tsv file (e.g., adding columns, computing formulas, formatting, charting, cleaning messy data); create a new spreadsheet from scratch or from other data sources; or convert between tabular file formats. Trigger especially when the user references a spreadsheet file by name or path — even casually (like "the xlsx in my downloads") ... The deliverable must be a spreadsheet file. Do NOT trigger when the primary deliverable is a Word document, HTML report, standalone Python script, database pipeline, or Google Sheets API integration, even if tabular data is involved."

**② docx（835 字符，枚举 + 兜底 + 否定最工整）**
> "Use this skill whenever the user wants to create, read, edit, or manipulate Word documents (.docx files) or Word templates (.dotx files). Triggers include: any mention of 'Word doc', 'word document', '.docx', '.dotx', or requests to produce professional documents with formatting like tables of contents, headings, page numbers, or letterheads. Also use when ... If the user asks for a 'report', 'memo', 'letter', 'template', or similar deliverable as a Word or .docx file, use this skill. Do NOT use for PDFs, spreadsheets, Google Docs, or general coding tasks unrelated to document generation."

**③ discernment-nudge（983 字符，行为型 skill：触发时机 + 动作 + 频率上限 + 排除清单 + 指向正文边界）**
> "After you give a substantive answer or draft that the user may act on ... invoke this skill BEFORE finalizing your reply and then, if it applies, append 2-3 short follow-up questions ... Do this at most once per conversation. Skip it when the user asked a trivial how-to or simple lookup, ... — the skill file explains these boundaries and the exact output format."

（反例参考：claude-api 1068 字符，结构是全文最强的 `TRIGGER — ... / SKIP only when ... (overrides all triggers)` 双段式，但**超了 1024**，只能当结构范本、不能当长度范本。）

### B6 可复用模板句式

```
① 通用能力型
<一句话能力定位>. Use this skill whenever the user wants to <动作簇 1>, <动作簇 2>,
or <动作簇 3>. Triggers include: any mention of '<用户原话>', '<文件扩展名>', '<功能词>'.
Do NOT use for <相邻但不同的领域 A>, <领域 B>, or <领域 C>.

② 交付物判据型
Use this skill any time <文件类型/产物> is the primary input or output. This means any task
where the user wants to: <枚举 4-6 种任务>. Trigger especially when the user references
<对象> by name or path — even casually (like "<口语示例>"). The deliverable must be
<产物类型>. Do NOT trigger when the primary deliverable is <其他产物>, even if <共同要素> is involved.

③ 行为注入型（前后置动作）
After <某个可识别的时机>, invoke this skill BEFORE <你的默认动作> and then <要追加的输出>.
Do this at most <频率上限>. Skip it when <排除条件 1>, <排除条件 2>, or <排除条件 3>.

④ 选择器/路由型（多领域）
<能力定位>. Choose the right <variant> based on <判据>: <判据 A> -> read <文件 A>;
<判据 B> -> read <文件 B>. Do not answer from memory.
```

写作校验（来自 `improve_description.py` L134-138）：用祈使句（"Use this skill for" 而非 "this skill does"）；聚焦用户意图而非实现细节；要**有辨识度**（description 之间在抢注意力）；**不要堆具体 query 清单**（L127-131 明确说会过拟合且撑爆预算）。

---

## C. SKILL.md 正文骨架

### C1 章节出现频率（19 个样本逐个核对）

| 章节类型 | 命中 | 样本 |
|---|---|---|
| 任务路由表 / 决策树（先分流再干活） | 5 | docx、pptx、xlsx（`Task → Approach` 表首屏）、webapp-testing（ASCII Decision Tree）、claude-api（Reading Guide） |
| 可复制的命令/代码块 | 12 | pdf(18 块)、skill-creator(15)、slack-gif-creator(9)、pptx(5)、webapp-testing(5)、algorithmic-art(5)、docx(3)、claude-api(3)、web-artifacts-builder(2)、mcp-builder(1)、xlsx(1)、discernment-nudge(1) |
| Gotchas / Common Pitfall(s) | 5 | docx `Creating with docx-js — gotchas`、pptx `Creating with pptxgenjs — gotchas`、xlsx `openpyxl gotchas`、webapp-testing `## Common Pitfall`、claude-api `## Common Pitfalls` |
| 验证 / QA（跑脚本或看图） | 4 | docx `Verify the output`、pptx `QA (Required)`（Content/File/Visual 三级）、xlsx `Recalculate (mandatory)`、webapp-testing（reconnaissance-then-action） |
| Dependencies | 4 | docx、xlsx、pptx、slack-gif-creator(`requirements.txt`) |
| Reference / RESOURCES / Next Steps（指向子文件） | 6 | mcp-builder、webapp-testing、algorithmic-art、pdf、skill-creator、internal-comms |
| When to use / When NOT to | 4 | internal-comms、discernment-nudge、doc-coauthoring、academy-guide |
| 设计哲学 / Principles（创意类） | 4 | frontend-design、canvas-design、algorithmic-art、slack-gif-creator |
| 平台差异分支（Claude.ai / Cowork） | 1 | skill-creator |

### C2 三种可复用骨架

**骨架 1 · 工具/产物线（docx、xlsx、pptx 几乎同构，92-271 行）**
```
frontmatter
# <产物> creation, editing, and analysis
一句本质："A .docx is a ZIP archive of XML files."
## Task → Approach 表（Create / Edit / Read 三分，每行给工具）
> Script paths below are relative to this skill's directory.   ← 路径基准声明
## 创建工具 gotchas（逐条：症状 → 正确写法，10-20 条）
## 验证（渲染/校验脚本 + 看图指令）
## 编辑既有文件（结构手术：unpack → edit → zip → validate）
## 特殊能力（comments / tracked changes / 主题 / 图表）
## Dependencies（一行，标明哪些已预装）
```

**骨架 2 · 工程流程线（mcp-builder 252 行）**
```
# <主题> Guide
## Overview（一句话 + 质量的判据）
# Process
  ### Phase 1 研究 → Phase 2 实现 → Phase 3 评审测试 → Phase 4 评测
  （每 phase 内用 #### x.y 编号；每个子步骤末尾给 "Reference: ./reference/xxx.md"）
# Reference Files
  ## 文档库：按「何时读」分组（Load First / During Phase 1-2 / During Phase 4）
```

**骨架 3 · 创意/审美线（frontend-design 71 行、canvas-design 130 行）**
```
# <主题>
角色化一句（"作为一家设计工作室的设计总监..."）      ← 用身份替代规则
## 从题材出发（先确定 subject，再谈形式）
## 设计原则（可判定的具体判断，而非"要漂亮"）
## 已知的 AI 默认值 = 反面清单（"以下是最常见的生成痕迹"）
## 过程：plan → 对照 brief 复核 → 构建 → 自评
## 克制与自我批评（"把大胆用在一个地方"）
```
创意类的关键不是"多写要求"，而是**把"templated 默认值"逐条命名出来**（frontend-design L25-28 列出三个排版 tell、L38-43 列出 5 类成簇风格；pptx L190-192 禁 accent line / 装饰色条 / 米色背景）。

### C3 渐进式披露的落地（三级加载，`skill-creator/SKILL.md` L86-98）

| 层级 | 内容 | 预算 | 落地规则 |
|---|---|---|---|
| L1 metadata | `name` + `description` | ~100 words，**永远在上下文** | 所有"何时用"信息只放这里（L67：`All "when to use" info goes here, not in the body.`） |
| L2 SKILL.md 正文 | 流程、判据、gotchas、验证 | `<500 lines ideal` | 主文件只放"每次都要用的判断与命令" |
| L3 resources | scripts / references / assets | 无上限，按需加载 | scripts 可执行而不入上下文 |

三条具体指示方式（都在样本里）：
1. **带条件地指路**：`For advanced features, JavaScript libraries, and detailed examples, see REFERENCE.md. If you need to fill out a PDF form, read FORMS.md and follow its instructions.`（pdf L11）—— 条件 + 文件名 + 动作，三要素齐全。
2. **声明路径基准，防止模型猜路径**：`> Script paths below are relative to this skill's directory.`（docx L17、xlsx L18、pptx L19）；claude-api 更进一步：`Every {lang}/..., shared/... path cited in this document is relative to this skill's base directory, and none of those files' content is included above - Read each one on demand`（L523）。
3. **给"何时读"打标签**：mcp-builder 的 `## 文档库（Load First）` / `（Load During Phase 1/2）` / `（Load During Phase 4）`；internal-comms 用编号步骤 + `Load the appropriate guideline file from the examples/ directory` + 兜底 `If the communication type doesn't match any existing guideline, ask for clarification`。

> 超过 300 行的 reference 要加目录（L98）；主文件逼近 500 行时，官方要求"再加一层层级 + 明确的下一跳指针"（L96），而不是继续堆正文。claude-api 就是这条的极端执行：主文件只保留 Quick Reference + Reading Guide，其余 60+ 个 `shared/*.md` 全部按需读。

---

## D. 脚本与工具

### D1 `scripts/` 里放什么（按被复用的理由分类）

| 类型 | 样本 | 为什么值得做成脚本 |
|---|---|---|
| 结构手术（解包/重打包/增删） | docx `merge_runs.py` `accept_changes.py` `comment.py`；pptx `add_slide.py` `clean.py` | 手工改 OOXML 必错（`Never copy a slide file by hand`） |
| 校验器（schema / 关系 / 内容类型） | `office/validate.py`、xlsx `recalc.py` | 输出正确性可机械判定 |
| 渲染器（转 pdf → 转图） | `office/soffice.py` + `pdftoppm` | 让 agent **看图**验收，而不只看代码 |
| 提取/读取器 | pptx `slide_text.py` `thumbnail.py` | 把二进制读成 markdown / 网格图，省上下文 |
| 生命周期管理 | webapp-testing `with_server.py` | 起服务、等端口、跑脚本、收尾 |
| 打包/评测 | skill-creator `run_eval.py` `run_loop.py` `generate_review.py` `aggregate_benchmark.py` | 长流程自动化 |
| 依赖清单 | slack-gif-creator `requirements.txt` | 声明式依赖 |

判据（skill-creator L304）：**如果多个测试 run 都各自临时写了同一个 helper，就该把它收进 `scripts/`**——"Write it once, put it in scripts/, and tell the skill to use it."

### D2 SKILL.md 如何安全地指引运行脚本（6 条实证约定）

1. **声明路径基准**：`Script paths below are relative to this skill's directory.`（docx L17 / xlsx L18 / pptx L19）。有相对路径就必须有这句。
2. **`--help` 优先、当黑盒用、别读源码**：webapp-testing L14 —— `Always run scripts with --help first ... DO NOT read the source until you try running the script first and find that a customized solution is absolutely necessary. These scripts can be very large and thus pollute your context window.`
3. **依赖"已预装"，禁止先装**：`docx is preinstalled — do not run npm install first; write the script and require('docx') directly. Only if that require fails: npm install docx.`（docx L21；xlsx L16、pptx L33 同构）。这既是省时也是省 token。
4. **每个脚本表格化：一行一个用途**（pptx L21-29 的 `| Script | What it does |` 表），把"选哪个脚本"变成查表而不是探索。
5. **跑完必须验证，并规定"什么不算通过"**：
   - xlsx：`recalc.py` 返回 JSON；`status` 为 `errors_found` 时 **exit code 仍是 0** —— `only that case exits non-zero ... never treat a clean exit as a clean workbook`（L44-46）；`A green recalc proves your formulas evaluate, not that they are right`（L48）。
   - pptx：`A pass is not proof of a valid file`（L233）。
   - validate 类脚本一律支持 `--original` 基线，避免把模板自带的问题算到自己头上（pptx L28、L222-227）。
6. **产出物交给评测者的写法要具体**：`Pass the absolute paths printed above directly to the view tool`（pptx L265）；`ls page-*.jpg # then Read the images`（docx L44）。**不要手改打包后的 XML，改生成器再重建**（pptx L51）。

### D3 `quick_validate.py` 校验项清单（逐条，顺序即执行顺序）

1. `SKILL.md` 存在（L17-19）。
2. 文件以 `---` 开头 —— 排除 BOM/空行/前置注释（L23-24）。
3. 前导块能被 `^---\n(.*?)\n---` 匹配到（L27-29）。
4. YAML 能被 `yaml.safe_load` 解析（L34-39）。
5. 解析结果是 dict，不是字符串/列表（L36-37）。
6. 顶层键 ⊆ `{name, description, license, allowed-tools, metadata, compatibility}`（L42-50）。
7. `name` 存在（L53-54）。
8. `description` 存在（L55-56）。
9. `name` 是 str（L60-61）。
10. `name` 匹配 `^[a-z0-9-]+$`（kebab-case）（L65-66）。
11. `name` 不以 `-` 开头/结尾、无 `--`（L67-68）。
12. `name` 长度 ≤ 64（L70-71）。
13. `description` 是 str（L75-76）。
14. `description` 不含 `<` 或 `>`（L80-81）。
15. `description` 长度 ≤ 1024（L83-84）。
16. `compatibility`（若存在）是 str 且 ≤ 500（L87-92）。
17. 成功后打印 `Skill is valid!` 并 `sys.exit(0)`；任何一条失败打印原因并 `exit(1)`（L101-103）。

> 注意它**不检查**：正文行数、`license` 文件是否存在、`name` 与目录名是否一致、scripts 是否可执行、description 的句子结构。这些属于"评审项"，不是"校验项"——写流程时要分开对待。

### D4 `package_skill.py` 的打包含义（再强调一次）

`validate → 排除（`__pycache__`/`node_modules`/`*.pyc`/`.DS_Store`/根层 `evals/`）→ 以 `skill-name/` 为前缀 zip → 产出 `skill-name.skill``。因此**目录名 = 分发标识**，改名即断链；更新既有 skill 时官方明确要求 `Preserve the original name`（skill-creator L439），并且先 `cp` 到可写位置再编辑（L440，安装目录可能只读）。

---

## E. 评测闭环（skill-creator 的 eval 流程）

### E1 主循环（`skill-creator/SKILL.md` L10-30、L472-485）

```
① 想清楚做什么 → ② 写草稿 → ③ 造 2-3 个真实测试 prompt
→ ④ 跑「with-skill vs baseline」→ ⑤ 产出定性(HTML viewer)+定量(benchmark)
→ ⑥ 用户评审 feedback → ⑦ 依据反馈重写 → 重复 → 扩量
```
灵活条款：用户说"别跑一堆 eval，陪我聊聊"就照做（L26）；流程顺序可换（L28）。

### E2 具体步骤与产出物

| 步骤 | 动作 | 产出物 |
|---|---|---|
| 1 造测试用例 | 2-3 个"真实用户会说的话"（L143）；先只写 prompt，不写断言（L145） | `evals/evals.json`（`skill_name` + `evals[]: {id, prompt, expected_output, files, expect(ations)}`，schemas.md L11-35） |
| 2 同 turn 并跑 | 每个用例 spawn 两个 subagent：**with-skill 与 baseline 同时发**（L171），baseline 按场景取"无 skill"或"旧版本快照"（L184-186） | `<skill>-workspace/iteration-N/eval-<name>/{with_skill,without_skill,old_skill}/outputs/` + `eval_metadata.json`（L188-197） |
| 3 跑的同时写断言 | 客观可验证、名字可读；主观产出（文风/设计）不强加断言（L203） | 回填 `evals.json` 与 `eval_metadata.json` |
| 4 收 timing | subagent 完成通知里带 `total_tokens`/`duration_ms`，**只此一次，必须立刻落盘**（L209、L219） | `timing.json` |
| 5 判分 | grader subagent 读 `agents/grader.md`；能脚本判的必须写脚本判（L225）；`grading.json` 字段名必须是 `text/passed/evidence`（L225） | `grading.json`（+ `metrics.json`、claims、eval_feedback） |
| 6 聚合 | `python -m scripts.aggregate_benchmark <iter> --skill-name <name>`（L229）；with_skill 放在 baseline 之前 | `benchmark.json` + `benchmark.md`（pass_rate/time/tokens 的 mean±stddev 与 delta，schemas.md L219-305） |
| 7 分析师过一遍 | 读 `agents/analyzer.md` 的 "Analyzing Benchmark Results"：找出**恒过的断言（无区分度）**、高方差（可能 flaky）、时间/token 的 tradeoff（L234） | `notes[]` |
| 8 开 viewer | `generate_review.py <iter> --skill-name ... --benchmark ...`；Claude.ai/Cowork 用 `--static`；**不要自己写 HTML**（L249） | 浏览器两 tab（Outputs / Benchmark） |
| 9 读反馈 | 空反馈 = 用户觉得没问题（L282）；焦点放在有具体抱怨的用例 | `feedback.json` |
| 10 迭代 | 改 skill → 重跑全量到 `iteration-N+1/`（含 baseline）→ 带 `--previous-workspace` 让用户对比上一轮 | 新的 iteration 目录 |

### E3 三个支撑 agent 的职责边界（`agents/*.md`）

- **grader**：逐条断言判 PASS/FAIL 并**引用证据**；额外抽取并核查三类 claim（factual/process/quality）；还要**反过来批评 eval 本身**（"An assertion that passed but would also pass for a clearly wrong output"）；不确定时举证责任在断言一侧（L99）。无部分分（L223）。
- **comparator**：盲测 A/B，不看来源只看产出；自建 rubric（content: correctness/completeness/accuracy；structure: organization/formatting/usability）；断言分数服从整体任务完成度（L199）。
- **analyzer**：两份工作——(a) 事后分析"赢在哪"，输出 `improvement_suggestions`（带 `priority: high/medium/low` + `category` + `expected_impact`）；(b) 基准注记：只描述数据、**不许**在此阶段提改进建议（L271）。

### E4 description 优化闭环（独立于正文优化）

1. 生成 20 条触发 eval：8-10 条 should-trigger + 8-10 条 should-not-trigger（L339）。要求"真实到有细节"：文件路径、岗位背景、列名、公司名、URL、小写/缩写/typo 混排（L348）。
   - Bad: `"Format this data"`, `"Extract text from PDF"`, `"Create a chart"`（L350）
   - Good: `"ok so my boss just sent me this xlsx file (its in my downloads, called something like 'Q4 sales final FINAL v2.xlsx') and she wants me to add a column that shows the profit margin as a percentage..."`（L352）
   - 负例要"近似而不是明显无关"（L358："Write a fibonacci function" 对 PDF skill 来说太简单，测不出东西）。
2. 用 `assets/eval_review.html` 让用户改 eval 集（占位符三处替换；L364-371）。
3. 后台跑 `python -m scripts.run_loop --eval-set ... --skill-path ... --model <当前会话模型> --max-iterations 5 --verbose`（L382-388）：**60% train / 40% held-out test**，每条 query 跑 **3 次**得触发率，然后 `claude -p` 提新描述，最多 5 轮，按 **test 分数**选 `best_description`（防过拟合，L394）。
4. 落地：只替换 frontmatter 的 description，展示 before/after + 分数（L404）。
5. 机制前提（L398-400）：skill 只以 `name + description` 出现在 `available_skills` 里；**模型只对"自己搞不定"的任务才查 skill**，所以 eval query 和 trigger 设计都要足够"实"。

### E5 值得迁移到通用 skill 创作流程的 5 件事

1. **双跑对照（with-skill vs baseline）** —— 没有 baseline 的"效果"无法归因；且必须**同时发起**，否则时间和环境差异污染结论。
2. **先落 prompt、后补断言** —— 让 eval 生成与判分并行，不阻塞。
3. **判分优先脚本化** —— "scripts are faster, more reliable, and can be reused across iterations"（L225）。
4. **区分"客观可验证"与"主观审美"** —— 后者交给人看（viewer + feedback），不要硬造断言。
5. **description 单独作为一个可优化变量** —— 有独立 eval 集、独立循环、独立评分（test 集选优）。

---

## F. 反面清单（官方明确指出，逐条带出处）

| # | 反模式 | 后果 / 官方说法 | 出处 |
|---|---|---|---|
| 1 | 把 "when to use" 写进正文 | 触发只看 description，正文再好也不会被调用 | skill-creator SKILL.md L67 |
| 2 | description 越写越像 query 清单 | 过拟合 + 挤占所有 query 的上下文预算 | improve_description.py L127-131 |
| 3 | 通篇 `ALWAYS`/`NEVER`/`MUST` 大写硬约束 | "that's a yellow flag" —— 应解释 why 而非喊口号 | skill-creator L302 |
| 4 | 主文件堆到 500 行以上 | 触发即吞上下文；应加层级 + 跳转指针 | 同上 L96 |
| 5 | 300 行以上的 reference 不写目录 | 模型无法定位，等于没写 | 同上 L98 |
| 6 | 测试 prompt 不是"真实用户会说的话" | eval 测的是你的想象，不是真实触发 | 同上 L143 |
| 7 | 负例选明显无关的 query | "too easy — it doesn't test anything" | 同上 L358 |
| 8 | 用"读这个文件"这类单步 query 测触发 | 单步任务本就不会触发 skill，结论无效 | 同上 L400 |
| 9 | 给主观产出硬加断言 | 断言测不出审美，只会制造假信心 | 同上 L203；grader.md L9 |
| 10 | 断言只查"存在"不查"正确" | "A passing grade on a weak assertion is worse than useless" | grader.md L9、L75、L96-97 |
| 11 | 拿 2-3 个样例反复调参 | "if the skill ... works only for those examples, it's useless" | skill-creator L298 |
| 12 | 保留没在干活的段落 | "Remove things that aren't pulling their weight" | 同上 L300 |
| 13 | 每个 run 都重写同一个 helper 却不收进 scripts/ | 每次调用都在重造轮子 | 同上 L304 |
| 14 | 先自己评产出再看人 | `GENERATE THE EVAL VIEWER *BEFORE* evaluating inputs yourself` | 同上 L451 |
| 15 | 自己写 HTML viewer / 用别的测试 skill | `DO NOT use /skill-test`；`no need to write custom HTML` | 同上 L165、L249 |
| 16 | benchmark/grading 字段名自创 | viewer 读到空值（`config` vs `configuration`） | schemas.md L305；skill-creator L225 |
| 17 | timing 数据没当场落盘 | 通知里的 `total_tokens` 不落盘就永久丢失 | skill-creator L219；schemas.md L201 |
| 18 | 更新既有 skill 时改 name / 直接改只读安装目录 | 分发链断、写入失败 | skill-creator L439-441 |
| 19 | 先 `pip install` 再写脚本 | 环境里本来就预装；白等还可能失败 | docx L21、xlsx L16、pptx L33 |
| 20 | 为了"看看它怎么实现的"通读大脚本 | 污染上下文 | webapp-testing L14 |
| 21 | 把校验通过当成正确 | `A green recalc proves your formulas evaluate, not that they are right`；`A pass is not proof of a valid file` | xlsx L48；pptx L233 |
| 22 | 用 `data_only=True` 读完又保存 | 公式被永久替换为字面值 | xlsx L73 |
| 23 | 手改打包后的 OOXML 修补问题 | 应改生成器再重建 | pptx L51 |
| 24 | 交出"AI 味"默认设计（accent line、米色底、全部圆角卡、单词斜体强调） | 被明确点名为生成痕迹 | pptx L190-192；frontend-design L25-28、L38-43；web-artifacts-builder L20 |
| 25 | skill 里塞恶意/越权/让用户意外的内容 | Principle of Lack of Surprise：不得含恶意代码、不得配合误导性请求 | skill-creator L111-113 |

---

## G. 一页式「SKILL.md 创作检查清单」

**格式（机器可判，先过这一关）**
- [ ] 1. 目录名 = `name` = kebab-case（`^[a-z0-9-]+$`，≤64 字符，无 `--`、无首尾 `-`）。
- [ ] 2. `SKILL.md` 位于 skill 根目录，第 1 行第 1 列就是 `---`，UTF-8 无 BOM，frontmatter 正常闭合。
- [ ] 3. frontmatter 只含 `{name, description, license, allowed-tools, metadata, compatibility}`；自定义字段全部塞进 `metadata`。
- [ ] 4. `description` ≤1024 字符、不含 `<`/`>`；`compatibility`（若用）≤500 字符。
- [ ] 5. 跑过 `python -m scripts.quick_validate <skill-dir>`（或等价校验）并得到 `Skill is valid!`。
- [ ] 6. 正文 <500 行；超了就拆 `references/` 并在主文件留跳转指针；>300 行的 reference 有 TOC。

**description（决定会不会被用）**
- [ ] 7. 四段式齐备：做什么 + 何时用（`Use this skill whenever ...`）+ 触发线索（文件类型/用户原话/功能词）+ 负向边界（`Do NOT ...`）。
- [ ] 8. 至少 1 条**具体用户措辞**或真实文件扩展名，而不是抽象名词。
- [ ] 9. 含 1-2 个"近邻但不同"的排除项，避免误触发。
- [ ] 10. 祈使句开头，讲用户意图而非实现细节；与同域 skill 有区分度。
- [ ] 11. 触发 eval 集已建：8-10 正例 + 8-10 个**tricky** 负例，且 query 足够"实"（多步、有细节）。

**正文（决定用得好不好）**
- [ ] 12. 开头三件套：一句本质定位（如"A .docx is a ZIP archive of XML files"）+ `Task → Approach` 路由表/决策树 + 路径基准声明（若引用脚本）。
- [ ] 13. 有 Gotchas 段：每条写"症状 → 正确写法"，而不是罗列 API。
- [ ] 14. 有验证段：一条可执行命令 + 一张要看的图 + 明确规定"什么不算通过"。
- [ ] 15. 用祈使句；关键约束解释 **why**；避免全大写 MUST/ALWAYS。
- [ ] 16. 所有引用的子文件都写了"何时读 + 相对谁的路径 + 读完做什么"。

**资源与脚本**
- [ ] 17. 确定性/重复性工作已沉到 `scripts/`，并在正文用表格列出"脚本 → 用途"；脚本能 `--help` 自查。
- [ ] 18. 依赖写清"哪些已预装、失败时才装什么"；有 `requirements.txt`/Dependencies 行。
- [ ] 19. 脚本的退出码语义与 JSON 字段写进正文（成功也可能有错误、什么才算失败）。
- [ ] 20. `assets/` 只放产出要用的文件；`evals/` 放根目录（打包时会被排除）。

**闭环**
- [ ] 21. 2-3 个真实测试 prompt + 一个同 turn 发出的 baseline。
- [ ] 22. 断言客观可验证、名称可读；主观项交人工评审。
- [ ] 23. 迭代留痕：`iteration-N/` 目录、`benchmark.json`、`feedback.json`；每轮只补真正拖分的短板，同时删掉没在干活的段落。
- [ ] 24. 最后跑 `package_skill` 产出 `name.skill`，并核对 zip 内路径以 `name/` 打头。

---

## H. 跨样本归纳：6 条可迁移的写作手法

1. **能用表格就别写段落**。样本里所有"选择"都被表格化：`Task | Approach`（docx/xlsx/pptx）、`Script | What it does`（pptx）、`Phase → Which reference to load`（mcp-builder）、`Area | Stale prior | Current API`（claude-api 的 drift 表）。表格让模型一次扫完、可对比、可引用行。
2. **用身份/意图替代规则清单**（创意类专用）。frontend-design 开篇不是说"要好看"，而是"像一家以给每个客户独特视觉身份著称的设计工作室的设计总监那样工作"，随后才给可判定的原则。canvas-design 同理：先造"艺术运动宣言"，再"用视觉表达它"。
3. **把"AI 默认值"显式列为禁令**。这是创意类最高杠杆的手法：frontend-design 逐条点名（单词斜体强调、全大写 label、01/02/03 编号、香草奶油底 + 陶土色、SaaS 卡片包）；pptx 禁 accent line / 装饰色条 / 米色背景；web-artifacts-builder 一句话概括"AI slop"（居中布局、紫色渐变、统一圆角、Inter 字体）。**命名默认值 = 让模型可自检**。
4. **用数字取代形容词**。pptx：元素间距 `< 0.3"` 视为过近、距边 `< 0.5"` 不合格、正文 `14pt`/caption `10pt` 为下限、每页讲述 `1.5-2 分钟`；xlsx：颜色 RGB 定量（`0,0,255` = 硬编码输入）；skill-creator：`20 条`触发 eval、`60/40` train/test、每条 query 跑 `3 次`、`2-3 个`测试 prompt、最多 `5 轮`。可测量的约束才可验收。
5. **每段结尾写"下一步去哪"**。流程类样本在 phase 收尾处一律指向具体文件（`See language-specific guides ...`），主文件末尾一律有 `Reference Files / RESOURCES / Next Steps`。反之，pdf 的 `## Next Steps` 三条全是指路（`For advanced ... see REFERENCE.md`、`If you need to fill out a PDF form, follow FORMS.md`）。
6. **给不匹配的情况写兜底分支**。internal-comms：`If the communication type doesn't match any existing guideline, ask for clarification or more context`；claude-api：`Before You Start` 先扫非 Anthropic 供应商标记，命中就停下问用户；webapp-testing：静态 HTML 直接读、失败则降级为动态处理。没有兜底分支的 skill，一旦落在样本外就会硬编。

### 三种范式的对照（用于选型，不是优劣）

| 维度 | 工具/产物线（docx、xlsx、pptx、pdf） | 工程流程线（mcp-builder、skill-creator） | 创意/行为线（frontend-design、canvas-design、discernment-nudge、academy-guide） |
|---|---|---|---|
| 主文件野心 | 92-314 行，只留"每次都用得上"的判据 | 252-485 行，阶段化 + 每阶段指路 | 32-209 行，靠身份/边界/反面清单 |
| description 长度 | 长（437-950），几乎全是触发线索与否定边界 | 中（277-319），能力域为主 | 两端分化：短（204-324）或极长（983-992） |
| scripts/ | 必需（解包/校验/渲染） | 必需（评测/打包） | 通常无 |
| 验证段 | 必需（渲染看图 / validate / recalc） | 必需（eval + benchmark） | 弱验证（截图自评 / 人工 feedback） |
| 主要失败模式 | 产物损坏、字体溢出、公式错 | 过拟合样例、断言无区分度 | 生成"AI 味"默认值、误触发/不触发 |

---

## 附：本次分析的一手证据位置

- 硬约束实现：`skills/skill-creator/scripts/quick_validate.py`、`package_skill.py`
- 方法论叙述：`skills/skill-creator/SKILL.md`（L64-141 写 skill；L163-290 跑 eval；L292-322 改进；L333-404 description 优化）
- 评测数据结构：`skills/skill-creator/references/schemas.md`；判分规则 `agents/grader.md`
- description 优化算法：`scripts/improve_description.py`、`scripts/run_eval.py`、`scripts/run_loop.py`
- 骨架样本：`skills/docx|pdf|xlsx|pptx/SKILL.md`、`skills/mcp-builder/SKILL.md`、`skills/webapp-testing/SKILL.md`、`skills/frontend-design/SKILL.md`
- 仓库组织：`README.md`、`.claude-plugin/marketplace.json`、`template/SKILL.md`、`spec/agent-skills-spec.md`（已外链）
