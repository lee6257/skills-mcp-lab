# 分诊与批量修复策略

> 报告只是诊断。真正的效率来自「按缺陷类型批量修」，而不是「按文件逐个读」。本文件给排序方法与可直接套用的替换规则。

## 1. 三种排序，三种适用场景

| 排序 | 怎么排 | 适用 | 不适用 |
|---|---|---|---|
| **按级别**（默认） | P0 → P1 → P2 | 上线前准入、迁移前扫描 | 想快速证明「有改善」时（P0 可能很少） |
| **按缺陷类型** | 缺陷码命中数降序 | 团队维护的库、缺陷高度集中（如全库缺触发句） | 缺陷分散在多种类型且每类只有几例 |
| **按分数** | `score` 升序 | 只修 Top 20、时间有限 | 大库（100+）会陷入逐个修 |

**推荐组合**：先按级别清 P0（通常 0–5 个），再按缺陷类型批量修 P1，最后按分数抽查 P2。

## 2. 跳过原则（先划边界，再动手）

**只修自有维护的目录。** 以下目录里的缺陷只记录、不修：

- 第三方镜像 / vendored 目录（例如从官方仓库复制进来的 skill）
- 归档目录（`archive/`、`legacy/`、`deprecated/`）
- 自动生成目录（带生成器标记、批量模板产物）
- 实验目录（`experiments/`、`drafts/`）

判据：**改了会不会与上游冲突 / 下次同步会被覆盖**。会 → 跳过。

## 3. 替换规则库（按缺陷码）

### `descTrigger` — 全库缺触发句

统一套用公式（保留原「做什么」部分，追加触发列举）：

```
<原描述>。当用户 <原话 A> / <原话 B>；或出现 <症状 C>、<症状 D> 时使用。不用于 <邻居任务>（用 <other-skill>）。
```

批量做法：
1. 用脚本导出 `name + description` 清单（JSON 里有 `descChars`，先筛 <160 字符的）
2. 只对「高频使用」的技能手写触发句（20/80 法则），其余套模板
3. 复扫，确认 `descTrigger` 命中数下降

### `noBoundary` — 缺负向边界

在「何时使用」小节后追加：

```markdown
## 何时不要使用

- <相邻任务 A> → 用 `<other-skill>`
- 需要 <副作用/权限> → 用 <工具或 MCP>
```

注意：负向边界只在**真实重叠**时写；滥写会让模型在边界任务上犹豫。

### `fmUnknown` — 非标准 frontmatter 键

| 键 | 处理 |
|---|---|
| `disable-model-invocation` / `argument-hint` / `user-invocable` | 仅 Claude Code 支持；跨宿主时移入插件清单，正文改写成「人工显式调用」说明 |
| `requires`（如 `mcp: [x]`） | 移入正文「前置条件」；确需机器盘点依赖时保留，并在 `references/hosts.md` 注明代价 |
| `category` / `version` / 自定义业务键 | 移到仓库级清单（如 `skills/index.json`），不进 SKILL.md |

### `huge` — 正文 >30KB

三步拆分：

1. **可执行部分** → `scripts/`（校验、生成、转换、抓取）；正文只留「何时运行哪个脚本 + 退出码含义」
2. **长表格/字段清单/平台差异** → `references/<主题>.md`（一个文件一个主题）
3. **主文件**保留：何时用/何时不用、判定规则、阶段与验证点、红旗清单、参考文件索引

复扫确认 `huge` 消失且 `unlinked` 未上升。

### `unlinked` — 外置文件未被引用

在正文对应分支处补一行**行内引用**：

```markdown
需要完整字段说明时读 `references/schema.md`；需要批量校验时运行 `scripts/validate.mjs`。
```

判据：`references/` 里每个文件都应至少被正文引用一次；`assets/` 每个模板都应写明「复制哪个、替换哪几处」。

### `stub` — 正文过短

不要补「背景介绍」。按顺序补三样：**判定规则**（做什么/不做什么）、**每步验证点**、**失败恢复**。仍不足说明这个技能不该存在——合并进相邻技能或删掉。

### `refMissing` — 引用文件不存在

二选一：把被引用文件放进 skill 目录（推荐，语义完整），或把引用改为「仓库内相对路径 + 前置条件说明依赖该仓库」。**不要**直接删掉引用——那会让对应分支失去指引。

### `bom` / `readme` / `todo`

- `bom`：用编辑器「UTF-8 无 BOM」另存，或 `powershell -c "[IO.File]::WriteAllText($p, (Get-Content $p -Raw), [Text.UTF8Encoding]::new($false))"`
- `readme`：内容并入 SKILL.md 或 `references/overview.md` 后删除
- `todo`：要么补完，要么把未完成段落移入 `references/backlog.md` 并在 SKILL.md 标注「未覆盖」

## 4. 前后对比（交付时必须给）

```bash
node scripts/audit_library.mjs <库> --json before.json --md before.md
# ...修复...
node scripts/audit_library.mjs <库> --json after.json --md after.md
```

比较字段：

| 字段 | 期望 |
|---|---|
| `summary.issueFreq` | 每项下降；任何上升项都要解释 |
| `summary.perfectRate` | 上升 |
| `summary.verdicts['重写']` | → 0 |
| `summary.byRepo[*].avgScore` | 整体上升 |

交付句式：「P0 从 12 → 0；`descTrigger` 从 431 → 38（保留的 38 个是第三方镜像，按跳过原则不修）；零缺陷率 14% → 61%。」

## 5. 修复优先级的一个反直觉

**先修「被引用最多」的技能，而不是分数最低的技能。**

原因：一个被其它技能/文档频繁引用的技能（例如总入口 `using-*`、团队规范 `*-conventions`），它的缺陷会沿着引用链放大；而一个从未被触发的孤立技能，即使分数为 0 也只是噪音。

判断方法：在库内 grep 技能名被引用的次数，取 Top 5 与本报告 Top 20 的交集优先处理。
