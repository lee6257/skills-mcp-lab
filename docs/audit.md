---
layout: default
title: 语料体检结果
---

# 语料体检结果（1,969 个 SKILL.md）

用自建的 [skill-library-audit](skills.html) 对全部语料跑了一遍——**既是实测报告，也是对工具的验证**。

方法：15 项可机械判定的检查；三次指标校准（`noBoundary` 降为建议级、`refMissing` 降为需人工确认、零缺陷口径改为 `P0+P1+P2==0`）避免用有偏指标下结论。

---

## 总览

| 指标 | 数值 |
|---|---|
| 技能数 | 1,969（44 个来源仓库） |
| 零缺陷 | **595（30.2%）** |
| 重写（P0） | 190（9.7%） |
| 返工（P1） | 1,068（54.2%） |
| 小修（P2） | 116（5.9%） |

缺陷命中 Top 3：缺负向边界 1,863（建议级）／**description 无触发条件 1,210（61%）**／name 非法 148。

## 按来源仓库

| 来源 | 技能数 | 零缺陷 | P0 | 缺触发句 | 平均分 |
|---|---:|---:|---:|---:|---:|
| composio（批量生成） | 864 | 8 | 93 | 849 | 89 |
| github/awesome-copilot（官方集合） | 494 | 200 | 39 | 238 | 93 |
| wshobson/agents | 185 | 169 | 1 | 0 | **100** |
| stripe/agent-toolkit | 77 | 63 | 0 | 7 | 99 |
| anthropics/claude-plugins-official | 62 | 40 | 6 | 6 | 94 |
| aws-apex-skills | 38 | 14 | 0 | 15 | 94 |
| cyanheads × 2 | 70 | 30 | 4 | 16 | 95 |
| obra/superpowers-skills | 31 | 0 | **31** | 27 | 53 |
| anthropics/skills | 20 | 9 | 2 | 3 | 94 |
| github-mcp-server | 18 | 1 | 0 | 17 | 92 |
| fastmcp | 16 | 5 | 2 | 10 | 90 |
| obra/superpowers | 15 | 12 | 0 | 1 | 99 |
| context7 / supabase / python-sdk | 12 | 全满 | 0 | 0 | **100** |
| awslabs-mcp | 8 | 1 | 6 | 1 | 76 |

## 三个结论

1. **「格式写错」不是主要问题，「触发没设计」才是**——190 个 P0 里 93 个来自同一次批量生成；但 61% 的技能描述里没有任何触发条件。
2. **「官方集合」≠高质量**：`awesome-copilot` 平均 93（39 个 P0），不如 `wshobson/agents`（100）与 `stripe/agent-toolkit`（99）。
3. **规范分裂是真实成本**：`obra/superpowers`（99 分）与它拆出的 `superpowers-skills`（53 分、31 个 P0）用了两套 frontmatter——后者把触发条件移到了自定义字段 `when_to_use`，在只认 `name`+`description` 的宿主上等于失效。

## 自己跑一遍

```bash
node 03-skills/skill-library-audit/scripts/audit_library.mjs <你的库根目录> \
  --json before.json --md report.md --top 20
```

退出码 `1` 表示存在 P0。修复顺序：**先 P0（死技能）→ 再按缺陷类型批量修 P1（触发率，收益最大）→ 最后 P2（可维护性）**；修完必须重跑，比较两份 JSON 的 `verdicts` 与 `issueFreq`。

[← 返回首页](index.html) ｜ [原始报告](https://github.com/lee6257/skills-mcp-lab/blob/main/05-reports/audit-corpus-findings.md)
