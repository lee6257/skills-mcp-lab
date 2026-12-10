# 技能库批量体检报告

> 库根目录：`C:\AI_Project\workspace\ai基础知识理解\skills-mcp-lab\01-corpus`｜技能数：**1969**｜生成时间：2026-12-10T05:49:42.880Z

## 1. 总览

| 指标 | 值 |
|---|---|
| 技能数 | 1969 |
| 零缺陷 | 595（30.2%） |
| 通过 / 小修 / 返工 / 重写 | 595 / 116 / 1068 / 190 |

## 2. 缺陷分布（按检查项）

> P3 = 建议级（不参与结论与评分）。

| 检查项 | 级别 | 命中数 | 占技能数 | 说明 |
|---|---:|---:|---:|---|
| `noBoundary` | P3 | 1863 | 94.6% | 无「何时不要用」负向边界（建议级，不计入结论） |
| `descTrigger` | P1 | 1210 | 61.5% | description 无触发条件（Use when / 当…时） |
| `name` | P0 | 148 | 7.5% | name 缺失/非 kebab-case/与目录不一致 |
| `refMissing` | P2 | 101 | 5.1% | 行内引用的 references/assets 文件不存在（需人工确认是否为示例路径） |
| `unlinked` | P2 | 72 | 3.7% | 有 references/scripts/assets 但正文未引用 |
| `fmUnknown` | P1 | 56 | 2.8% | frontmatter 含非标准键 |
| `huge` | P2 | 51 | 2.6% | 正文 > 30KB（建议拆 references/scripts） |
| `descLen` | P0 | 28 | 1.4% | description 超过 1024 字符或少于 60 字符 |
| `descAngle` | P0 | 15 | 0.8% | description 含 < 或 > |
| `stub` | P1 | 13 | 0.7% | 正文 < 400 字符（占位） |
| `todo` | P2 | 12 | 0.6% | 正文含未完成占位标记 |
| `readme` | P2 | 9 | 0.5% | skill 目录内含 README.md |
| `descMissing` | P0 | 1 | 0.1% | description 缺失 |

## 3. 按仓库汇总（按平均分倒序）

| 仓库 | 技能数 | 平均分 | P0 数 | 零缺陷数 |
|---|---:|---:|---:|---:|
| mcp-servers | 203 | 96 | 10 | 3 |
| skills | 845 | 93 | 81 | 56 |
| awesome-lists | 872 | 89 | 94 | 0 |
| mcp-tooling | 47 | 89 | 7 | 4 |
| protocol | 2 | 83 | 0 | 0 |

## 4. 待修优先级 Top 25

| # | skill | 分数 | 结论 | 缺陷 |
|---:|---|---:|---|---|
| 1 | `Executing Plans` | 24 | 重写 | name, descLen, descTrigger, fmUnknown, noBoundary |
| 2 | `Sharing Skills` | 24 | 重写 | name, descLen, descTrigger, fmUnknown, noBoundary |
| 3 | `siege` | 48 | 重写 | descAngle, descTrigger, fmUnknown, huge, noBoundary, unlinked |
| 4 | `terraform-skill` | 52 | 小修 | refMissing, refMissing, refMissing, refMissing, refMissing, refMissing, refMissing, refMissing, refMissing, refMissing, refMissing, refMissing, refMissing, refMissing, refMissing, refMissing |
| 5 | `Apollo Automation` | 54 | 重写 | name, descTrigger, fmUnknown, noBoundary |
| 6 | `Attio Automation` | 54 | 重写 | name, descTrigger, fmUnknown, noBoundary |
| 7 | `Capsule CRM Automation` | 54 | 重写 | name, descTrigger, fmUnknown, noBoundary |
| 8 | `Gong Automation` | 54 | 重写 | name, descTrigger, fmUnknown, noBoundary |
| 9 | `Gumroad Automation` | 54 | 重写 | name, descTrigger, fmUnknown, noBoundary |
| 10 | `Hunter Automation` | 54 | 重写 | name, descTrigger, fmUnknown, noBoundary |
| 11 | `Instantly Automation` | 54 | 重写 | name, descTrigger, fmUnknown, noBoundary |
| 12 | `Kommo Automation` | 54 | 重写 | name, descTrigger, fmUnknown, noBoundary |
| 13 | `Lemon Squeezy Automation` | 54 | 重写 | name, descTrigger, fmUnknown, noBoundary |
| 14 | `Wave Accounting Automation` | 54 | 重写 | name, descTrigger, fmUnknown, noBoundary |
| 15 | `code-review` | 54 | 重写 | descLen, descTrigger, fmUnknown, noBoundary |
| 16 | `pdf-processing` | 54 | 重写 | descLen, descTrigger, fmUnknown, noBoundary |
| 17 | `refunds` | 54 | 重写 | descLen, descTrigger, stub, noBoundary |
| 18 | `git-workflow` | 54 | 重写 | descLen, descTrigger, stub, noBoundary |
| 19 | `escalation` | 54 | 重写 | descLen, descTrigger, stub, noBoundary |
| 20 | `refunds` | 54 | 重写 | descLen, descTrigger, stub, noBoundary |
| 21 | `git-workflow` | 54 | 重写 | descLen, descTrigger, stub, noBoundary |
| 22 | `Brainstorming Ideas Into Designs` | 54 | 重写 | name, descTrigger, fmUnknown, noBoundary |
| 23 | `Finishing a Development Branch` | 54 | 重写 | name, descTrigger, fmUnknown, noBoundary |
| 24 | `Code Review Reception` | 54 | 重写 | name, descTrigger, fmUnknown, noBoundary |
| 25 | `Remembering Conversations` | 54 | 重写 | name, descTrigger, fmUnknown, noBoundary |

## 5. 修复建议（按普遍性排序）

1. **`noBoundary`（1863 个，94.6%）** — 补「何时不要使用」的负向边界，并写明替代技能名，降低误触发。
2. **`descTrigger`（1210 个，61.5%）** — 给 description 补触发条件：一段「做什么」+ 3–6 条「Use when/当…时」；这是触发率的唯一来源。
3. **`name`（148 个，7.5%）** — name 缺失/非 kebab-case/与目录不一致
4. **`refMissing`（101 个，5.1%）** — 行内引用的 references/assets 文件不存在（需人工确认是否为示例路径）
5. **`unlinked`（72 个，3.7%）** — 存在 references/scripts/assets 却没有在正文用行内代码或链接引用；agent 不会主动去读。

## 6. 复检方式

```bash
node audit_library.mjs "C:\AI_Project\workspace\ai基础知识理解\skills-mcp-lab\01-corpus" --json audit-before.json --md report.md
# 修复后重跑，按 category 比较 issueFreq 与 verdicts 的差值
```
