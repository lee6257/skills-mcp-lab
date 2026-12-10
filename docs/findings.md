---
layout: default
title: 关键发现
---

# 关键发现：与直觉相反的 7 条

全部来自对 **1,969 个 `SKILL.md`** 与 **37 个 MCP 仓库**的机器统计，外加对官方 SDK / 协议规范的源码级复核。

---

## ① 加 `references/` 不会让主文件变短，反而更长

A 层（官方/企业）里**有** `references/` 的 37 个 skill，主文件中位 **19,990** 字符；**没有**的 39 个只有 **9,138**（2.2 倍）。

真正减负的是 **`scripts/`**——它可执行而不进上下文：`docx` 的 SKILL.md 只有 92 行，因为排版、校验、合并全压在脚本里。

> 口径：`references/` 只解决「不必一次读完」，不解决「主文件别写长」。**能脚本化就别写成段落。**

## ② 「官方 skill 特别长」是样本构成错觉

`anthropics-skills` 正文中位 **7,818** 字符，与社区 `obra-superpowers` 的 7,567 几乎相同。
把 A 层推到 16,760 的是企业样板 `aws-apex-skills`（19,943，占该层一半）——Terraform/IaC 流程本来就长。

## ③ description 的触发力来自结构，不来自长度

| 信号 | 手写（n≈600） | 批量生成（n=864） |
|---|---:|---:|
| 含触发句（`Use when`） | **约 69%** | 1.6% |
| 引用用户原话 | **约 24%** | 1.0% |
| 写负向边界（`Do NOT use`） | **约 31%** | 0% |

107 字符的 description 也能达到 93% 触发句覆盖；96 字符的模板描述只有 1%。

## ④ 把流程写进 description，会让 agent 跳过正文

实测：在 description 写「code review between tasks」后，agent 只做 1 次评审，而正文流程图要求 2 次。删掉流程摘要、只留触发条件后才正确。

> 规则：**「何时用」压倒「做什么」**；流程细节留给正文。

## ⑤ 禁令会反噬——只对「知道规则但偷懒」有效

措辞对抗测试里，禁令组的无用内容显著多于 recipe 组，甚至劣于「无指引」对照。给有效措辞追加一句 "unless it matters"，会让它从稳定退化为噪声。

> 对「形状不对/漏元素」类失败，用**正向 recipe**（先写 A，再补 B，检查 C），不要写「不要写空话」。

## ⑥ 官方仓库自己也违规——正好命中两条硬约束

- `anthropics-skills/skills/claude-api`：description **1,068 字符 > 1,024 上限**（官方自己的 `quick_validate.py` 会判 FAIL），正文 114 KB。
- `anthropics-skills/template`：`name: template-skill` 与目录名 `template` 不一致，正文 33 字符。

> 规则要从**校验器与大规模统计**来，不能从单个样本的观感来。

## ⑦ MCP 侧：三处「公认说法」被源码推翻

| 流传说法 | 源码事实 |
|---|---|
| `from mcp.server.fastmcp import FastMCP` | `mcp` 2.x 中该模块是只抛 `ModuleNotFoundError` 的**墓碑**；`FastMCP` 属独立 PyPI 包 `fastmcp` |
| schema 校验失败返回 `isError: true` | TS v2 在 schema 层抛**协议错误 `-32602`**；`isError` 只属 handler 内业务错误 |
| `CHARACTER_LIMIT`（25000 字符）是规范 | 规范与两个官方 SDK 都**没有**；仅见 mcp-builder 工程建议，awslabs 实践是 `max_length`+`start_index` 续读 |

另确认：`Tool.required = [name, inputSchema]`（根必须 `type:"object"`）、`ListToolsResult` 必填 `tools`+`ttlMs`+`cacheScope`+`resultType`、分页只有 `cursor/nextCursor`（`has_more/total` 属应用层）。

---

## 这些结论怎么用

它们已经写进 5 个技能包的可执行规则里（不是躺在报告里）：

- 触发词怎么写 → `skill-authoring/references/description.md`
- 拆分与体量 → `skill-authoring/references/body-patterns.md`
- 测试与评分 → `skill-authoring/references/evaluation.md`
- MCP 工具契约 → `mcp-authoring/references/tool-contract.md`
- 每条规则的出处 → 各包的 `references/evidence.md`

[← 返回首页](index.html) ｜ [看完整分析报告](https://github.com/lee6257/skills-mcp-lab/blob/main/02-analysis/01-structure-findings.md)
