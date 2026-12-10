# 交付验证报告

> 本文件记录本次整理结束时的实际验证结果，可随时重跑命令复现。
> 验证时间：2026-12-10（Asia/Shanghai）

## 1. 四个技能包：格式校验

命令（在 `skills-mcp-lab/` 下）：

```powershell
foreach ($p in "skill-authoring","mcp-authoring","skill-mcp-architect","skill-mcp-review") {
  node 03-skills/skill-authoring/scripts/validate_skill.mjs "03-skills/$p"
}
```

实际结果：

| 技能包 | 文件数 | 体积 | 校验结果 |
|---|---:|---:|---|
| `skill-authoring` | 14 | 75.8 KB | 通过（error 0 / warn 0） |
| `mcp-authoring` | 8 | 103.5 KB | 通过（error 0 / warn 0） |
| `skill-mcp-architect` | 3 | 26.9 KB | 通过（error 0 / warn 0） |
| `skill-mcp-review` | 3 | 25.4 KB | 通过（error 0 / warn 0） |

校验器本身也做过回归：对语料中的官方 skill（`anthropics-skills/skills/docx`、`mcp-builder`、`obra-superpowers/skills/writing-skills`、`aws-apex-skills/skills/ecs-architect`）全部通过；对批量生成的低质量 skill（`composio-skills/-21risk-automation`）能正确报出 `name` 非 kebab-case。

## 2. 语料体积与 9 GB 约束

| 指标 | 实测 |
|---|---|
| `01-corpus/` 总字节 | 225,169,599 bytes |
| 折合 | **214.7 MB = 0.210 GB** |
| 占 9 GB 预算 | **2.33%** |
| `SKILL.md` 总数 | 1,041 |
| 真实文件数（不含 `.git`） | 13,032 |
| 仓库目录 | 20 个（15 个有内容） |

结论：**远低于 9 GB 上限**，无需裁剪。未克隆成功的仓库由网络中断造成，已在 `00-manifest/clone-log/rescue-status.txt` 逐次记录，并由 `04-scripts/rescue-clone.ps1` 持续重试。

## 3. 脚本可执行性

| 脚本 | 验证方式 | 结果 |
|---|---|---|
| `03-skills/skill-authoring/scripts/validate_skill.mjs` | 对 4 个包 + 语料样本运行 | 通过；对错误样例能报 error |
| `03-skills/skill-authoring/scripts/scaffold_skill.mjs` | 生成 `demo-check`（workflow 类型）再校验 | 通过（error 0 / warn 0），生成后自动建 `evals/evals.json` 骨架 |
| `04-scripts/analyze-skills.mjs` | 全语料运行 | 963→1041 条记录，输出 `skills.json` + `skills-summary.json` |
| `04-scripts/analyze-patterns.mjs` | 全语料运行 | 输出 `patterns.json` + `05-reports/pattern-library.md` |
| `04-scripts/analyze-mcp.mjs` | 对 20 个仓库运行 | 输出 `mcp.json` + `mcp-summary.json`（8–11 个有效仓库，空仓库自动跳过） |
| `04-scripts/build-catalog.mjs` | 全量运行 | 输出 `catalog-skills.md` / `.csv`（963 行） |

## 4. 交付物清单核对

| 交付物 | 路径 | 状态 |
|---|---|---|
| 技能包 ×4 | `03-skills/` | ✅ 全部通过校验 |
| 定量分析 | `02-analysis/01-structure-findings.md` | ✅ |
| 语料地图 | `02-analysis/02-corpus-map.md` | ✅ |
| 深度笔记 ×3 + 索引 | `02-analysis/notes/` | ✅ |
| 模式库 | `05-reports/pattern-library.md` | ✅ |
| 执行摘要 | `05-reports/executive-summary.md` | ✅ |
| 技能目录 | `05-reports/catalog-skills.md` / `.csv` | ✅ |
| 语料清单与元数据 | `00-manifest/` | ✅ |
| 项目入口 | `README.md` | ✅ |
| 知识库交叉入口 | `AI知识库/06-补充/Skills与MCP实战实验室.md` | ✅ |

## 5. 未完成 / 已知缺口

1. **语料缺口**：`modelcontextprotocol/python-sdk`、`mcp-spec`、`inspector`、`fastmcp`、`github-mcp-server`、`playwright-mcp`、`serena`、`context7`、`punkpeye/awesome-mcp-servers`、`anthropics/claude-code` 等未克隆成功（网络在 09:05–09:30 间多次中断）。补齐后需重跑 `analyze-mcp.mjs` 并更新报告中的数字。
2. **技能评测未跑真实模型调用**：触发测试、execution 测试、with/without 对照方法已写入 `skill-authoring/references/evaluation.md`，但本机无可用模型配额，需在真实宿主执行。
3. **MCP 工具名自动提取不完整**：C# attribute 式（`microsoft/mcp`）与部分 TS 注册式无法稳定提取工具名，报告中相关结论按人工抽样标注。
4. **技能包未安装进 DSH 技能目录**：DSH 的用户级技能由 preset/bundle 提供，本会话未修改 profile（避免擅自改动运行环境）。包内已写清各宿主的安装方式。

## 6. 复现全部结论的命令

```powershell
cd skills-mcp-lab
powershell -NoProfile -ExecutionPolicy Bypass -File 04-scripts/rescue-clone.ps1 -MaxRounds 60
node 04-scripts/analyze-skills.mjs
node 04-scripts/analyze-patterns.mjs
node 04-scripts/analyze-mcp.mjs
node 04-scripts/build-catalog.mjs
node 03-skills/skill-authoring/scripts/validate_skill.mjs 03-skills/skill-authoring
```

## 7. 过程中发现并修正的缺陷

| # | 缺陷 | 影响 | 处置 |
|---|---|---|---|
| 1 | `analyze-mcp.mjs` 的 `hasCI` 用正斜杠匹配 `.github/workflows`，在 Windows 反斜杠路径下全判 false | 首版统计称「CI 覆盖 0/11」 | 已改为 `/[\\/]\.github[\\/]workflows[\\/]/` 并重跑：**9/11 有 CI**；两份报告已追加更正段落 |
| 2 | 校验器把「散文里举例的文件名」误判为缺失引用 | 自带 skill 报 error | 改为区分**强引用**（行内代码/链接，缺失→error）与**弱引用**（散文，缺失→info） |
| 3 | 校验器把行内代码内容剥掉后再查路径 | 真实引用漏检，误报 `REF-UNLINKED` | 只剔除围栏代码块，保留行内代码 |
| 4 | Windows PowerShell 5.1 按 ANSI 读取无 BOM 的 `.ps1` | 含中文路径的脚本参数变乱码、克隆全部失败 | 所有脚本改为 ASCII-only + `$PSScriptRoot` 解析根目录 |
| 5 | 分析口径在补克隆后漂移（963 → 1041） | 报告与原始 JSON 可能不一致 | 新增 `D-late-arrival` 分层隔离快照后到达的 78 条，A/B/C 三层数字保持不变；三份报告追加口径补记 |
| 6 | 追加段落经 PowerShell here-string 时，反引号+数字被当作转义（反引号+0 会变成 NUL 控制字符） | 追加文本出现缺字 | 改用 Node 以 UTF-8 直接写入 |

---

## 8. 第二轮补充（端到端验证 + 补语料）

### 8.1 新增第 5 个技能包：skill-library-audit

用 `skill-authoring` 的模板与规则**现场造出来**，再用它自己的检查器验证——这是对整套包的一次实战检验。

| 项 | 结果 |
|---|---|
| 文件 | `SKILL.md` + `references/audit-rules.md` + `references/triage.md` + `scripts/audit_library.mjs`（4 个，27.9 KB） |
| 格式校验 | 通过（error 0 / warn 0） |
| 自检 | 对 `03-skills/` 下 5 个包扫描：**零缺陷 5/5，结论全部「通过」** |

过程中校验器当场抓到我自己写的假引用（示例路径 `references/y.md`），修正后才通过——说明工具确实在起作用。

### 8.2 拿 1,041 个语料技能实战体检

| 指标 | 结果 |
|---|---|
| 技能数 | 1,041（3 个来源目录） |
| 零缺陷 | 124（11.9%） |
| 结论分布 | 通过 124 / 小修 34 / 返工 787 / 重写 96 |
| P0 集中度 | 96 个 P0 中 93 个来自同一次批量生成（composio 的 name 以连字符开头） |
| 最大普遍问题 | `descTrigger` 878 个（84%）技能描述里没有触发条件 |

报告：`05-reports/audit-corpus-skills.md`（原始）、`05-reports/audit-corpus-findings.md`（分析含三次指标校准）。

三次校准记录（避免用有偏指标下结论）：

1. `noBoundary` 由 P2 降为 **P3 建议级**——97% 技能都缺，计入会让零缺陷率失真为 1.5%
2. `refMissing` 由 P1 降为 **P2 需人工确认**——语料里大量是示例路径（`references/*.md`）
3. 零缺陷口径改为 `P0+P1+P2 == 0`（P3 允许存在）

### 8.3 安装脚本

`04-scripts/install-skills.ps1`：复制 5 个包到目标宿主目录并逐个校验。冒烟测试结果：

```
PASS  mcp-authoring
PASS  skill-authoring
PASS  skill-library-audit
PASS  skill-mcp-architect
PASS  skill-mcp-review
```

已知坑：参数名最初用 `$Host`，与 PowerShell 只读自动变量冲突 → 改为 `$TargetHost`（脚本内已注释）。

### 8.4 补语料

网络在 12:04 短暂恢复，补入 `github-mcp-server`（9.3 MB）、`wshobson-agents`（11.1 MB）、`obra-superpowers-skills`、`mcp-create-python-server` 等。
仍有 5 个目录为空（`punkpeye/awesome-mcp-servers`、`cyanheads-obsidian-mcp`、`mcp-python-sdk`、`mcp-use`、`mcp-spec`），补齐后需重跑 `analyze-mcp.mjs` 并更新 MCP 侧结论。

### 8.5 收尾状态（12:30）

| 项 | 数值 |
|---|---|
| 仓库目录 | 25 个（19 个有内容） |
| 语料体积 | 244.3 MB（9 GB 预算的 2.7%） |
| 真实文件数 | 15,119（不含 `.git`） |
| `SKILL.md` 总数 | 1,275 |
| 空目录（网络） | `punkpeye-awesome-mcp-servers`、`cyanheads-obsidian-mcp`、`fastmcp`、`mcp-python-sdk`、`mcp-spec`、`mcp-use` |
| 5 个技能包 | 全部通过校验（error 0 / warn 0）；自检 5/5 零缺陷 |

网络表现为「探测可通、单仓库克隆间歇失败」，循环重试已停止；需要时重跑 `04-scripts/rescue-clone.ps1`。

---

## 9. 第三轮：代理打通后的语料补齐（12:40–13:45）

### 9.1 问题定位

用户开启系统代理（WinINET 注册表 `ProxyEnable=1`，`127.0.0.1:7890`）后，**git 仍然多数失败**。逐项排查结论：

| 尝试 | 结果 | 结论 |
|---|---|---|
| 直接 `git ls-remote` | 22s 超时 | 系统代理对 git 不生效（git 不读 WinINET 注册表，只读 `http_proxy`/`git config http.proxy`） |
| `curl -x http://127.0.0.1:7890` | exit 35（SSL） | curl/gh 在本环境无法连通，只能靠 git |
| `git -c http.proxy=http://127.0.0.1:7890` | **成功（42s 克隆 python-sdk，1,726 文件）** | 正解：显式传 proxy 参数 |

### 9.2 解决方式

1. `rescue-clone.ps1` 增加 `-ProxyUrl`（默认 `http://127.0.0.1:7890`），探测与克隆都带 `-c http.proxy=.../-c https.proxy=...`
2. 新增 `clone-priority.ps1` / `clone-priority2.ps1` / `clone-priority3.ps1`：**小仓库优先、大仓库最后**，逐个重试并记日志到 `00-manifest/clone-log/`
3. 踩坑记录：`-c lowSpeedTime=600` 少写 `http.` 前缀导致全部克隆失败（git 报 `key does not contain a section`）——已修

### 9.3 补齐结果（两波，全部 try 1 成功）

| 仓库 | 体积 | 用途 |
|---|---|---|
| `mcp-spec`（modelcontextprotocol） | **150.1 MB** | 协议规范与 JSON Schema（此前 MCP 结论只能回溯二手文档，现有一手依据） |
| `fastmcp`（PrefectHQ） | 95.1 MB | Python 事实标准框架的源码级范式 |
| `awslabs-mcp` | 93.6 MB | 多服务器 monorepo 组织（175 个工具注册） |
| `mcp-registry` | 61.0 MB | 分发元数据与 `server.json` 规范 |
| `mcp-playwright` | 57.6 MB | 浏览器自动化 MCP |
| `context7` | 48.3 MB | 高星工具型 MCP |
| `mcp-inspector` / `mcp-ts-sdk` / `mcp-python-sdk` | 33.0 / 14.2 / 20.2 MB | 官方调试器与双语言 SDK |
| `anthropics-claude-plugins-official` | 29.1 MB | 官方插件市场的 skill 打包方式 |
| 其余（serena、cyanheads×2、supabase、playwright-mcp、quickstart-resources、claude-skills-mcp、example-remote-server、punkpeye 清单） | 0.3–12.6 MB | 生产级实现与索引 |

### 9.4 语料终态（13:45）

| 指标 | 数值 |
|---|---|
| 仓库目录 | 39 个（38 个有内容） |
| 语料体积 | **877.8 MB = 0.86 GB**（9 GB 预算的 **9.5%**） |
| 真实文件数 | 32,617（不含 `.git`） |
| `SKILL.md` | **1,464** |
| 有效 MCP 仓库（分析口径） | 33 个，788 个工具注册 |
| 体检结果 | 零缺陷 391（26.7%）／重写 151／返工 842／小修 80 |

### 9.5 待办

- 剩余 6 个候选未克隆（`anthropics/claude-code`、`contains-studio/agents`、`VoltAgent/awesome-agent-skills`、`mcp-use/mcp-use`、`smithery-ai/cli`、`github/awesome-copilot`），`clone-priority3.ps1` 正在重试
- MCP 侧结论已具备一手依据，但 `02-analysis/notes/03-mcp-authoring.md` 与 `03-skills/mcp-authoring/` 的规则需按源码复核（进行中）

### 9.6 终态（13:50，三波补齐全部完成）

| 指标 | 数值 |
|---|---|
| 仓库目录 | **44 个（全部有内容）** |
| 语料体积 | **1,381.7 MB = 1.35 GB**（9 GB 预算的 **15.0%**） |
| 真实文件数 | 43,196（不含 `.git`） |
| `SKILL.md` | **1,969** |
| 有效 MCP 仓库 / 工具注册 | 37 / 986 |
| 体检结果 | 零缺陷 595（30.2%）／重写 190／返工 1,068／小修 116 |

第三波补齐：`github/awesome-copilot`（262.7 MB，494 个 skill）、`anthropics/claude-code`、`contains-studio/agents`、`mcp-use/mcp-use`、`smithery-ai/cli`。
唯一失败：`VoltAgent/awesome-agent-skills`（克隆返回空响应）。

### 9.7 一手源码复核带来的修正（MCP 部分）

补齐 `mcp-spec`（150 MB）、`mcp-ts-sdk`、`mcp-python-sdk`、`fastmcp` 后做源码级复核，发现技能包中有 3 处与事实不符，已列入修订：

| # | 原表述 | 源码事实 |
|---|---|---|
| 1 | `from mcp.server.fastmcp import FastMCP` | mcp 2.x 中该模块是只抛 `ModuleNotFoundError` 的墓碑；`FastMCP` 属独立包 `fastmcp` |
| 2 | schema 校验失败 → `isError: true` | TS v2 在 schema 层抛协议错误 **`-32602`**；`isError` 只属 handler 内的业务错误 |
| 3 | `CHARACTER_LIMIT`（25000 字符「减项不截字」） | 规范与两个官方 SDK 均无此物，仅见 mcp-builder 工程建议；awslabs 实践是 `max_length`+`start_index` 字符级续读 |

另确认：`Tool.required=[name,inputSchema]`（inputSchema 根必须 `type:"object"`）、`ListToolsResult` 必填 `tools`+`ttlMs`+`cacheScope`+`resultType`、分页只有 `cursor/nextCursor`（`has_more/total` 属应用层）。
详细 13 条清单见 `02-analysis/notes/04-mcp-ecosystem.md` F 节。

---

## 10. 对 mcp-authoring 修订的二次核验（14:25）

`mcp-patch` 完成修订后列出 6 个「需人工复核」点。用已补齐的源码逐个核对，结果如下（**又抓出 1 个新错误并已修复**）：

| # | 待核点 | 核验结果 | 证据 |
|---|---|---|---|
| 1 | `mcp.server` 是否导出 `Context` | ❌ **不导出**（`__all__` 只有 `CacheHint`/`Server`/`ServerRequestContext`/`MCPServer`/`NotificationOptions`/`InitializationOptions`） | `01-corpus/mcp-tooling/mcp-python-sdk/src/mcp/server/__init__.py` |
| 1b | 正确写法 | ✅ `from mcp.server import MCPServer` + `from mcp.server.mcpserver import Context`（后者在子包 `__init__` 中导出）；官方文档另注明「没有 `from mcp import MCPServer`」 | 同上 + `docs/first-steps.md` L51 + `src/mcp/server/mcpserver/__init__.py` |
| 2 | 客户端错误对象字段 | ✅ 两侧都有 `code`：Python `client.py` 用 `e.code == INVALID_PARAMS`；TS 用 `ProtocolError.fromError(response.error.code, …)` 与 `error.code === HEADER_MISMATCH_ERROR_CODE` | `src/mcp/client/client.py` L601；`packages/*/src/client.ts` L2328、L2497 |
| 3 | mcp 2.x 客户端是否保留 `initialize()` | ✅ 保留（Python client 仍有 `async def initialize`）；「无 initialize 的世代」只适用于 2026-07-28 的服务端生命周期描述 | `src/mcp/client/session.py` |
| 4 | `resultType` 是否必填 | ✅ 在 `required` 列表中（`schema/2026-07-28/schema.json` L136–148） | `01-corpus/protocol/mcp-spec/schema/2026-07-28/schema.json` |
| 5 | `zod: ^4.2.0` 是否该写死 | ✅ 与官方 SDK 自己的 workspace catalog 一致（`pnpm-workspace.yaml` 中 `zod: ^4.2.0`），保留合理；但应在文字上标注「以 SDK peer 依赖为准」 | `01-corpus/mcp-tooling/mcp-ts-sdk/pnpm-workspace.yaml` |
| 6 | `evidence.md` 语料缺口声明 | ✅ 已改为「已由 04 笔记一手复核补齐」，与事实一致（`mcp-spec`/`python-sdk` 均已克隆） | `02-analysis/raw/mcp.json` |

### 本次新增修正

`assets/templates/python-server.md`：

```python
# 修正前（会 ImportError）
from mcp.server import Context, MCPServer
# 修正后
from mcp.server import MCPServer                     # 没有 from mcp import MCPServer
from mcp.server.mcpserver import Context             # Context 在 mcpserver 子包导出
```

复检：`node validate_skill.mjs 03-skills/mcp-authoring` → 通过（error 0 / warn 0），8 files / 124 KB。

**方法论结论**：二手文档（mcp-builder 的 reference）与一手源码在 3 个点上冲突（Python 导入、`isError` 边界、`CHARACTER_LIMIT`），**一律以源码+schema 为准**；而修订本身仍可能引入新错误（`Context` 导入），所以「修订后必须再核一遍」应写进流程，而不是靠运气。
