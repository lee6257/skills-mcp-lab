# 深度阅读笔记索引

三份笔记由独立分析员通读语料后写成，合计 ~1400 行，是 `03-skills/` 中规则的直接来源。每条规则都标注了出处文件，可回溯核对。

| 文件 | 覆盖 | 最有价值的内容 |
|---|---|---|
| [01-skills-core.md](01-skills-core.md) | `anthropics/skills` 官方技能库：skill-creator、template、spec、docx/pdf/xlsx/pptx/mcp-builder/webapp-testing | 官方硬约束（description ≤1024 且不含 `<>`、name ≤64、允许的 frontmatter 键、打包排除项）、skill-creator 的 eval 闭环（with/without 对照、脚本判分、description 优化 60/40 切分）、25 条官方点名反面清单 |
| [02-skills-community-enterprise.md](02-skills-community-enterprise.md) | `obra/superpowers`（writing-skills 及其 references）+ `aws-samples/sample-apex-skills`（skill-design、ADR、apex-new-skill） | 三条反直觉实测：description 写流程会让 agent 跳过正文；禁令对「形状不对」类失败会反噬；测试的目标是收集 agent 的借口。企业治理：≤499 行硬门、13 项确定性检查、6 个 CI job、元技能「读仓库不读记忆」 |
| [03-mcp-authoring.md](03-mcp-authoring.md) | `anthropics/skills/skills/mcp-builder` 的 SKILL.md + 4 篇 reference + 2 个脚本；`microsoft/mcp` 生产实现旁证 | 第一性原理（零上下文 LLM 能否答对真实难题）、CHARACTER_LIMIT=25000「减项不截字」、10 维评分表 + 8 条一票否决、evaluation.py 的出题约束、10 条最常见错误（带出处） |

## 使用建议

- **写 skill 前**：读 01 的 A/B/C 节 + 02 的 A/B 节（约 20 分钟）。
- **写 MCP 前**：读 03 的 B/C/D/F 节。
- **争议裁决**：三份笔记结论冲突时，以「有可执行检查方法」的一方为准；仍冲突则回到 `01-corpus/` 原文核对。
- **不要把笔记当结论直接交付**：笔记是证据，交付物是 `03-skills/` 下的技能包。

## 口径提醒

笔记写作时，部分 MCP 仓库（`modelcontextprotocol/python-sdk`、`mcp-spec` 等）因网络中断未克隆成功。相关笔记已明确声明语料缺失，并从官方 `mcp-builder` 文档与生产实现回溯结论，未引用未读材料。

## 第 4 篇：MCP 生态源码级复核

| 文件 | 覆盖 | 最有价值的内容 |
|---|---|---|
| [04-mcp-ecosystem.md](04-mcp-ecosystem.md) | `mcp-spec`（协议规范与 schema）、`mcp-ts-sdk`、`mcp-python-sdk`、`fastmcp`、`awslabs-mcp`、`github-mcp-server`、`mcp-inspector` | 规范级硬约束（`Tool.required`、`inputSchema` 根必须 object、`resultType`/`ttlMs`/`cacheScope` 必填、分页只有 `cursor/nextCursor`）；SDK 真实 API（`registerTool(name, config, handler)` + `serveStdio(factory)`）；13 条对 `mcp-authoring` 的修正清单 |
