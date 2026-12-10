---
layout: default
title: Skills × MCP 研究实验室
---

# Skills × MCP 研究实验室

**把 GitHub 上写得好的 Skills 与 MCP 项目拆开看结构，蒸馏成 5 个可直接安装的技能包。**

语料不是「收藏夹」，是**规则来源**——每条结论都能回溯到具体仓库、文件或统计数字。

[技能包](skills.html) ｜ [关键发现](findings.html) ｜ [语料体检](audit.html) ｜ [GitHub 仓库](https://github.com/lee6257/skills-mcp-lab)

---

## 30 秒看懂

| 问题 | 答案 |
|---|---|
| 这是什么 | 44 个仓库、1,969 个 `SKILL.md`、37 个 MCP 服务器的结构分析 + 可安装技能包 |
| 有什么用 | 让你写 skill / MCP 时不用重新猜规则：触发词怎么写、正文多长、工具怎么切分、哪些是规范哪些是传说 |
| 怎么用 | 直接读某个包的 `SKILL.md`，或让 AI 助手「按 `03-skills/<包名>` 执行」 |
| 有什么证据 | 每个规则都能追到源文件；报告里标了数字与「未统计」 |

## 5 个技能包

| 包 | 解决什么 | 何时用 |
|---|---|---|
| [skill-authoring](https://github.com/lee6257/skills-mcp-lab/blob/main/03-skills/skill-authoring/SKILL.md) | 写/改/评审一个 SKILL.md（触发词、渐进式披露、5 类骨架、测试） | 「帮我把这套流程做成技能」 |
| [mcp-authoring](https://github.com/lee6257/skills-mcp-lab/blob/main/03-skills/mcp-authoring/SKILL.md) | 写可发布的 MCP 服务器（工具契约、schema、分页、token 经济、安全） | 「帮我写个 MCP server」 |
| [skill-mcp-architect](https://github.com/lee6257/skills-mcp-lab/blob/main/03-skills/skill-mcp-architect/SKILL.md) | 选型：skill 还是 MCP？两层架构怎么分工 | 「我该做哪个 / 怎么组合」 |
| [skill-mcp-review](https://github.com/lee6257/skills-mcp-lab/blob/main/03-skills/skill-mcp-review/SKILL.md) | 单体体检与打分，给可复检的修复建议 | 「这个能不能上线」 |
| [skill-library-audit](https://github.com/lee6257/skills-mcp-lab/blob/main/03-skills/skill-library-audit/SKILL.md) | 批量体检整个技能库（15 项检查 + 修复队列） | 「把这批 skill 检查一遍」 |

## 快速开始

```bash
git clone https://github.com/lee6257/skills-mcp-lab.git
cd skills-mcp-lab

# 校验某个技能包
node 03-skills/skill-authoring/scripts/validate_skill.mjs 03-skills/skill-authoring

# 生成一个新技能的骨架
node 03-skills/skill-authoring/scripts/scaffold_skill.mjs --name my-skill --type workflow --out ./tmp

# 批量体检你已有的技能库
node 03-skills/skill-library-audit/scripts/audit_library.mjs <你的库根目录> --json before.json --md report.md
```

## 语料规模

| 指标 | 数值 |
|---|---|
| 仓库 | 44 个（全部有内容） |
| `SKILL.md` | 1,969 个 |
| MCP 有效仓库 / 工具注册 | 37 / 986 |
| 语料体积 | 1.35 GB（本地；**未发布**，见下） |
| 本仓库体积 | 约 6 MB（分析 + 技能包 + 脚本） |

> **为什么不含语料**：`01-corpus/` 是第三方仓库副本，各自许可证不同、体积 1.35 GB。`00-manifest/repos.json` 记录了全部仓库与克隆参数，`04-scripts/` 可一键重新拉取。

## 阅读顺序建议

1. 想动手 → [技能包](skills.html)
2. 想知道为什么这么设计 → [关键发现](findings.html)
3. 想知道结论有多硬 → [语料体检](audit.html)

---

[MIT License](https://github.com/lee6257/skills-mcp-lab/blob/main/LICENSE) ｜ [发布说明](https://github.com/lee6257/skills-mcp-lab/blob/main/PUBLISH.md)
