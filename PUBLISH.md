# 发布说明（本仓库包含什么、不包含什么）

## 包含

| 目录 | 内容 | 体积 |
|---|---|---|
| `02-analysis/` | 结构分析报告、语料地图、4 篇深度笔记、机器统计原始数据 | ~4.2 MB |
| `03-skills/` | **5 个可安装技能包**（skill-authoring / mcp-authoring / skill-mcp-architect / skill-mcp-review / skill-library-audit） | ~0.3 MB |
| `04-scripts/` | 克隆与分析脚本（可复现） | ~0.1 MB |
| `05-reports/` | 执行摘要、模式库、语料目录、体检报告、验证记录 | ~1.6 MB |
| `00-manifest/` | 仓库清单（含"为什么选它"）、GitHub 元数据 | ~0.1 MB |

## 不包含

**`01-corpus/`（约 1.35 GB 的第三方仓库副本）没有发布。** 原因：

1. **版权**：这些仓库各自有许可证（MIT / Apache-2.0 / 部分无许可证），整体再分发不合适，也容易失效；
2. **体积**：GitHub 单仓库建议 <1 GB；
3. **可复现**：`00-manifest/repos.json` 记录了全部仓库与克隆参数，任何人可用 `04-scripts/clone-priority*.ps1` 自行拉取。

## 许可证

本仓库自有内容（分析、报告、技能包、脚本）采用 **MIT**。
`02-analysis/notes/` 中对第三方文档的引用均为**短句摘录 + 出处标注**，用于评论与分析。

## 复现

见 `README.md` 的「复现与更新」与「网络与代理」两节。
