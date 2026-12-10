---
layout: default
title: 5 个技能包
---

# 5 个技能包

每个包都是**可直接安装**的目录：`SKILL.md`（入口）+ `references/`（深度资料）+ `scripts/`（可执行）+ `assets/`（模板）。
全部通过零依赖校验器（error 0 / warn 0），且用同一套批量体检脚本自检为 **5/5 零缺陷**。

---

## 1. skill-authoring — 写技能

**何时用**：用户要把一类任务固化成技能；现有 skill 不触发、触发错、太长、换宿主失效。

**里面有什么**：
- `SKILL.md`：9 步工作流（访谈 → 选骨架 → 写 description → 写正文 → 拆分 → 校验 → 测试 → 打包）
- `references/`：`spec.md`（格式硬约束）、`description.md`（公式 + 10 组正反例）、`body-patterns.md`（5 类骨架 + 词频统计）、`evaluation.md`（触发/执行/压力测试与评分表）、`hosts.md`（多宿主映射）、`evidence.md`（每条规则的出处）
- `scripts/`：`validate_skill.mjs`（校验器）、`scaffold_skill.mjs`（一键生成骨架）
- `assets/templates/`：minimal / workflow / reference / tooling / review 五类模板

[打开 SKILL.md](https://github.com/lee6257/skills-mcp-lab/blob/main/03-skills/skill-authoring/SKILL.md)

---

## 2. mcp-authoring — 写 MCP 服务器

**何时用**：把内部 API 包成 MCP；工具太多模型选错；返回太大撑爆上下文；上线前自查。

**里面有什么**：
- `SKILL.md`：7 步（选形态 → 工具契约 → 实现 → 错误 → 安全 → 评测 → 发布）
- `references/`：`design.md`（Tool/Resource/Prompt 判定树、传输选择）、`tool-contract.md`（命名三层、description 五段式、分页、裁剪）、`engineering.md`（配置/打包/测试/CI）、`evaluation.md`（10 维评分表 + 8 条一票否决）、`evidence.md`
- `assets/templates/`：TypeScript（`McpServer` + `registerTool` + zod v4 + `serveStdio`）与 Python（官方 `MCPServer` + pydantic）两套骨架

> 已按一手源码复核：`mcp` 2.x 的 `mcp.server.fastmcp` 是墓碑文件、schema 校验失败走协议错误 `-32602`、`CHARACTER_LIMIT` 属工程建议而非规范。

[打开 SKILL.md](https://github.com/lee6257/skills-mcp-lab/blob/main/03-skills/mcp-authoring/SKILL.md)

---

## 3. skill-mcp-architect — 选型

**何时用**：「我该做 skill 还是 MCP」「两层架构怎么分」「依赖怎么声明」。

**里面有什么**：一页决策树、10 维判定表、两层架构契约、三种组合骨架（skill-only / mcp-only / skill+mcp）、反模式与成本对照。

[打开 SKILL.md](https://github.com/lee6257/skills-mcp-lab/blob/main/03-skills/skill-mcp-architect/SKILL.md)

---

## 4. skill-mcp-review — 单体体检

**何时用**：上线前检查；判断某个 skill / MCP 能不能用；批量审查前的单件深查。

**里面有什么**：30 秒分诊 → skill 审查流程（先跑校验器，再按 10 维评分）→ MCP 审查流程（先结果门，再 10 维）→ 固定报告格式 → P0/P1/P2 分级与处置时限。

[打开 SKILL.md](https://github.com/lee6257/skills-mcp-lab/blob/main/03-skills/skill-mcp-review/SKILL.md)

---

## 5. skill-library-audit — 批量体检

**何时用**：技能库 ≥5 个、要决定先修哪几个；迁移宿主前准入扫描；接手别人的库。

**里面有什么**：
- 15 项机械检查（格式、触发、体量、引用可达性、外置文件未引用、占位残留…）
- 评分与结论：`score = 100 − 30×P0 − 8×P1 − 3×P2`；P0 一票否决
- `references/triage.md`：按仓库/按缺陷/按分数三种排序，批量修复替换规则库
- 实战结果：对 1,969 个语料技能体检 → [看体检报告](audit.html)

[打开 SKILL.md](https://github.com/lee6257/skills-mcp-lab/blob/main/03-skills/skill-library-audit/SKILL.md)

---

## 安装到你的宿主

```bash
# Claude Code（复制到 ~/.claude/skills）
powershell -NoProfile -ExecutionPolicy Bypass -File 04-scripts/install-skills.ps1 -TargetHost claude

# Codex / Cursor / 任意宿主
powershell -NoProfile -ExecutionPolicy Bypass -File 04-scripts/install-skills.ps1 -TargetHost custom -Target D:\my\skills
```

脚本会逐个复制并跑一遍校验，输出 `PASS / FAIL`。
