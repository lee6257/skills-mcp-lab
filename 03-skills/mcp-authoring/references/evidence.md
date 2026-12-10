# 证据表：规则 → 出处

每条规则都能追溯到具体文件与原文要点。统计类结论给出数字。**「工程约定」标记的条目来自本技能包的工程判断，「工程建议（mcp-builder）」标记的条目只出现在 `anthropics/skills` 的 mcp-builder 文档里——两者都不是规范或官方 SDK 的事实**，反驳时先看这一列。规范与两个官方 SDK 的一手结论（分页字段、必填字段、`isError` 边界、命名字符集、Python `MCPServer`）**统一回溯到 `02-analysis/notes/04-mcp-ecosystem.md` 的 A / B / F 节**，那里锚定了规范 `2026-07-28`、TS SDK `@modelcontextprotocol/server` 2.5.0、Python `mcp` 2.x。

语料根：`skills-mcp-lab/01-corpus/skills/anthropics-skills/skills/mcp-builder/`（下称 `mcp-builder/`）；生产旁证根：`skills-mcp-lab/01-corpus/mcp-servers/microsoft-mcp/`（下称 `microsoft-mcp/`）。

## 1. 规则 → 证据

| 规则 | 证据文件 | 原文要点 | 数字 / 阈值 |
|---|---|---|---|
| 质量定义是「零上下文 LLM 能否答对难题」 | `mcp-builder/reference/evaluation.md` L32 | The measure of quality of an MCP server is NOT how well it comprehensively implements tools, but how well these implementations enable LLMs with no other context and access ONLY to the MCP server to answer realistic and difficult questions | — |
| stdio 禁止写 stdout | `mcp_best_practices.md` §Transport Note（L139）；`node_mcp_server_v2.md` §Serving/stdio | stdio servers should NOT log to stdout (use stderr)；one `console.log` corrupts the JSON-RPC stream | — |
| description 必须 narrow and unambiguous 且与实现一致 | `mcp_best_practices.md` §Tool Design（L58-61）；`node_mcp_server_v2.md` §Names and Descriptions | narrowly and unambiguously describe functionality；precisely match actual functionality；JSDoc comments are not extracted | — |
| description 要含「返回什么 / 何时改用兄弟工具 / 示例」 | `node_mcp_server_v2.md` §Names and Descriptions | Say what it does, what it returns, when to use a sibling tool instead, and give one or two example requests | 1–2 个示例 |
| 命名：snake_case + 动词开头 + 同 server 风格一致 | `mcp_best_practices.md` §Tool Naming（L48-54） | Use snake_case with service prefix；Format `{service}_{action}_{resource}` | **规范底线是 SHOULD**：字符集 `A-Za-z0-9_-.`、1–128、同 server 唯一（`server/tools.mdx:314-325`，见 `02-analysis/notes/04-mcp-ecosystem.md` F 节 F2）；规范**没有**强制 snake_case 或服务前缀 |
| 跨 server 撞名由客户端加前缀消歧 | 规范 `server/tools.mdx:327-337` | 客户端在聚合多个 server 时给工具名加前缀 | 服务前缀不是唯一性保证，只是可读性 |
| Python 侧 docstring **是** description 来源，TS 侧 JSDoc **不是** | `tools/base.py:85`（`description or fn.__doc__ or ""`）；`registerTool` 只读 `config.description` | — | 两边不对称（F 节 F8） |
| 文件名 / 工具名长度 ≤32 字符 | **工程约定**（本技能包） | 依据：客户端 UI 展示宽度、日志对齐、`name+description` token 成本可度量 | 32 |
| 原子操作，不等于一个 REST 端点一个 Tool | `mcp_best_practices.md` §Tool Design（"Keep tool operations focused and atomic"）；`SKILL.md` | Balance comprehensive API endpoint coverage with specialized workflow tools；When uncertain, prioritize comprehensive API coverage | — |
| 双格式 JSON + Markdown | `mcp_best_practices.md` §Response Formats（L65-82） | Support both JSON and Markdown formats；Markdown typically default；Convert timestamps to human-readable；Omit verbose metadata | 2 种格式 |
| 分页：尊重 limit + 应用层返回 has_more/next_offset + 不全量入内存 | `mcp_best_practices.md` §Pagination（L84-104） | Always respect the `limit` parameter；Default to reasonable limits: 20-50 items is typical；Never load all results into memory | 默认 20–50；本包锚定 20。**这是应用层设计**，与协议分页无关 |
| 协议分页字段只有 `params.cursor` / `result.nextCursor` | 规范 `server/utilities/pagination.mdx:28-111`；`schema.json` `PaginatedRequestParams` / `ListToolsResult` | cursor 不透明；空串合法（MUST NOT 当结束）；非法 cursor → `-32602`；页大小由服务端决定 | 规范**没有** `has_more`/`total`/`next_offset`/`next_cursor` |
| `tools/list` 响应必填 `tools` + `ttlMs` + `cacheScope` + `resultType` | `schema.json` `$defs.ListToolsResult.required`；`changelog.mdx:36`（SEP-2549） | `CacheableResult` 变为必需 | TS v2 默认填 `ttlMs:0`/`cacheScope:'private'` |
| `CallToolResult.content` 与 `resultType` 必填 | `schema.json` `$defs.CallToolResult.required`；`basic/index.mdx:73-85` | 只返回 `structuredContent` 时也必须给 `content`；缺 `resultType` 时客户端 MUST 当作 `complete` | 高层 SDK 自动填 |
| `limit` 1–100 / `offset` ≥0 | **工程约定**（锚定语料 20–50 区间上界收紧到 100） | 与响应尺寸上限联动：单页条目必须有硬上限 | 1–100 |
| `CHARACTER_LIMIT` = 25000 + 「减项不截字」 | `node_mcp_server_v2.md` §Character Limit | Cap responses with a CHARACTER_LIMIT (25,000 characters is a good default)；Stay under it by returning fewer items, never by cutting text；Measure the text the tool sends | **工程建议（mcp-builder），非规范**：规范、两个官方 SDK、fastmcp、awslabs、github-mcp-server 全都没有这个字段（F 节 F4） |
| 另一种被生产采用的裁剪做法：`max_length` + `start_index` 字符级续读 | awslabs `aws-documentation-mcp-server/.../server_aws.py:146-206` | 截到上限并返回 `start_index`，docstring 教模型把 `start_index` 设成上次响应的末尾 | 与「减项不截字」相反，但同样给了续读参数——两条路都合法 |
| `outputSchema` 只用于恒 JSON 工具 | `node_mcp_server_v2.md` §Output | Declare outputSchema only on tools whose output is always JSON | 根不必是 object，数组/标量合法（`server/tools.mdx:583-629`） |
| `structuredContent` 伴随同数据 JSON 文本 | 规范 **SHOULD**（`server/tools.mdx:505`，经 `node_mcp_server_v2.md` 转述） | 有 structuredContent 时同时提供 JSON 序列化文本 | SHOULD 非 MUST；两个官方 SDK 都自动镜像 |
| `outputSchema` **不隐含** `additionalProperties: false` | 规范里没有这句话；`additionalProperties:false` 正文只出现在「无参数 inputSchema」示例（`server/tools.mdx:299-301`） | outputSchema 只约束「是合法 2020-12 schema」 | 要严格就自己写进 schema |
| 错误通道：结构错 `-32602` / 业务错 `isError: true` | TS v2 `mcp.ts:402-415`（`ProtocolError(InvalidParams)`）；规范 `server/tools.mdx:765-790` | schema 校验失败在 handler 之前被拦；`isError` 用于工具执行错误（SEP-1303） | 两个通道模型可见性完全不同（F 节 F7） |
| 错误信息要给恢复动作、不外泄内部细节 | `mcp_best_practices.md` §Error Handling（L205-227） | Report tool errors within result objects (not protocol-level errors)；Provide helpful, specific error messages with suggested next steps；Don't expose internal implementation details | 示例句式 `Error: ${msg}. Try using filter='active_only'` |
| 不选 SSE | `mcp_best_practices.md` §Transport（L24-27） | Avoid SSE (deprecated in favor of streamable HTTP) | — |
| 远程用 Streamable HTTP，无状态优先 | `SKILL.md`；`mcp_best_practices.md` §Transport（L108-137） | Streamable HTTP for remote servers, using stateless JSON (simpler to scale and maintain) | — |
| HTTP 用 factory，每请求新实例 | `node_mcp_server_v2.md` §The Server Factory | module scope 复用实例 → 并发请求 `-32603 Internal server error` | — |
| 本地 HTTP 绑 127.0.0.1 + 校验 Host/Origin | `mcp_best_practices.md` §DNS Rebinding Protection（L181-187）；`node_mcp_server_v2.md` §Serving | Validate the `Origin` header；Bind to 127.0.0.1 rather than 0.0.0.0 | — |
| 输入校验交给 schema（Pydantic / Zod） | `mcp_best_practices.md` §Input Validation（L166-172） | Use schema validation (Pydantic/Zod) for all inputs；Check parameter sizes and ranges；Prevent command injection | — |
| 路径参数 realpath + 根白名单 | `mcp_best_practices.md` §Input Validation；`node_mcp_server_v2.md` §Resources | Sanitize file paths to prevent directory traversal；resolve template variable with realpath and reject anything outside your root | — |
| OAuth 2.1，只接受签发给本服务器的 token | `mcp_best_practices.md` §Authentication（L154-164）；`node_mcp_server_v2.md` §Authentication | Only accept tokens specifically intended for your server（`expectedResource` 比对 audience）；无 `expiresAt` 的 token 直接拒 | — |
| 注解只是 hints | `mcp_best_practices.md` §Tool Annotations（L190-201） | Annotations are hints, not security guarantees；Clients should not make security-critical decisions based solely on annotations | 4 个 hint：readOnly/destructive/idempotent/openWorld |
| 评分是严格字符串相等 | `mcp-builder/scripts/evaluation.py` L178 | `int(response_value == expected)` | 10 题 |
| 题目必须 READ-ONLY / INDEPENDENT / NON-DESTRUCTIVE / IDEMPOTENT | `evaluation.md` L36-56、L12-16 | Questions must be independent；MUST require ONLY NON-DESTRUCTIVE AND IDEMPOTENT tool use；Each question requires multiple (potentially dozens) tool calls | 4 条约束 |
| 题目不得被关键词直查解出 | `evaluation.md` L73-77 | Do not include specific keywords from the target content；Use synonyms, related concepts, or paraphrases | — |
| 答案要单一、稳定、可字符串比较、非列表 | `evaluation.md` L118-172 | Answers must be VERIFIABLE via direct string comparison；must be STABLE/STATIONARY；must NOT be complex structures | — |
| 答案形态要多样 | `evaluation.md` L159-163 | 覆盖 user/channel/message 概念下的 ID、名称、时间戳、URL、数值、布尔 | — |
| 出题不得读服务器源码 | `evaluation.md` L197、L206 | At NO stage should you READ the code of the MCP server implementation itself | 3 处强调 |
| 出题后必须自己做一遍并修正答案 | `evaluation.md` §Verification Process | Accumulate all CORRECT answers and replace any incorrect answers；Remove any qa_pair that require WRITE or DESTRUCTIVE operations | — |
| 探索期必须用 `limit` 自保 | `evaluation.md` L209-211 | BE CAREFUL: SOME TOOLS may return LOTS OF DATA which would cause you to run out of CONTEXT；use the `limit` parameter to limit results (<10) | 探索期 limit < 10 |
| Node ≥ 20、`zod` v4（`^4.2.0` 为**工程建议**下限） | `node_mcp_server_v2.md` §Requirements | zod 4.0–4.1 类型检查失败；4.1.13 之前会丢 `.describe()` 文本 | 官方 TS SDK 仓库用 catalog 锁、包内未写死小版本，别把 `^4.2.0` 当 SDK 声明 |
| 服务器名 `{service}_mcp` / `{service}-mcp-server`，不带版本号 | `mcp_best_practices.md` §Server Naming（L33-41） | general, descriptive, easy to infer from the task description, and without version numbers | — |
| 10 维评分权重与阈值 | **工程约定**（本技能包，依据 `evaluation.md` + `mcp_best_practices.md` 的检查项归并） | 权重反映「修复收益 / 失败代价」，阈值 ≈ 0.7 × 权重 | 满分 100 |
| 一票否决 8 条 | 语料原文 + **本包归并** | 每条都能指回 §Input Validation / §DNS Rebinding / §Error Handling / §Tool Annotations / §Character Limit | 8 条 |

## 2. 生产实现旁证（microsoft/mcp 与 github-mcp-server）

| 观察 | 证据文件 | 结论 | 对规则的影响 |
|---|---|---|---|
| 分发元数据双轨 | `microsoft-mcp/servers/Template.Mcp.Server/server.json` | `$schema`、`packages[{registryType, identifier, version, transport.type, packageArguments}]`；同一服务器可同时发 npm / pypi / nuget | 支撑 `server.json` 字段表 |
| 桌面端 bundle | `microsoft-mcp/mcpb/manifest.json` | `manifest_version`、`server.entry_point`、`mcp_config.command/args/platform_overrides`、`tools_generated` | 支撑 `mcpb/manifest.json` 字段表 |
| 工具面规模上限 | `microsoft-mcp/servers/Azure.Mcp.Server` + `AGENTS.md` | 100+ tools 时需要 `--namespace` 过滤、`--mode namespace` 代理、`--mode single` 单工具路由三种收敛模式；动因之一是 VS Code 的 **128-tool limit** | 支撑「工具面收敛」阈值 30 / 100 / 128 |
| 工具面成本可度量 | `microsoft-mcp/servers/Azure.Mcp.Server/perf/.../ToolCountMeasurement.cs` | 实例化整个服务器统计命令数，用 GPT-4o tokenizer（`o200k_base`）测 `name + description` 的精确 token 数；区分 `--count-tools`（仅名字 + 描述）与 `--mcp-startup`（含 inputSchema 完整成本） | 支撑「description 冗长 × 工具众多 = 预算透支」与维度 5 |
| 参数命名面向语义 | `microsoft-mcp/AGENTS.md` | 用 `subscription` 而非 `subscriptionId`（同时接受 ID 与名字）；用 `resourceGroup` 而非 `resourceGroupName`；资源名用单数；去掉无意义 `-name` 后缀 | 支撑 schema 规则 6 |
| 密钥与日志卫生 | `microsoft-mcp/AGENTS.md` | 明文要求不要把整个 options 对象打进日志（可能含敏感值） | 支撑工程化 §1 规则 4 |
| 契约变更流程 | `microsoft-mcp/changelog-entries/*.yaml` | 一个变更一个 YAML 条目，工具名 / 参数变更走显式流程 | 支撑版本与 CHANGELOG 规则 |
| toolsets 按需加载 | `github-mcp-server` 的 toolsets 设计（笔记转述） | 工具按 feature group 分组，客户端按需启用 | 支撑「按需 feature group / toolset」收敛手段 |
| 命名即边界 | `github-mcp-server`、`slack-mcp-server`（笔记转述） | 一个上游服务 = 一个服务器，服务器名跟随服务名 | 支撑单/多服务器拆分轴第 2 条 |

## 3. 语料缺口（必须声明）

| 缺口 | 影响 | 处理 |
|---|---|---|
| ~~`01-corpus/mcp-tooling/mcp-python-sdk` 为 0 文件~~ | ~~无法直接引用 Python SDK README / examples 的原始 API 说明~~ | **已由一手源码复核补齐**：Python `mcp` 2.x 的 `MCPServer` 改名、墓碑文件、docstring→description 见 `02-analysis/notes/04-mcp-ecosystem.md` B.2 / F 节 |
| ~~`01-corpus/protocol/mcp-spec` 为 0 文件~~ | ~~无法直接引用 spec 的 tools / transports 章节~~ | **已补齐**：规范 `2026-07-28` 的必填字段、分页、`isError`、无状态化见 `02-analysis/notes/04-mcp-ecosystem.md` A 节（逐条带 `schema.json` / `.mdx` 行号） |
| mcp-builder 文档把工程建议写成规范口吻（`CHARACTER_LIMIT`、必带服务前缀） | 曾导致技能包把工程建议当规范 | 全部标「工程建议（mcp-builder）」并给出规范原文对照（F 节 F2 / F4） |

## 4. 数字速查

| 数字 | 含义 | 出处 |
|---:|---|---|
| 25000 | 响应尺寸上限的默认字符数（**工程建议**，仅 mcp-builder 文档有，非规范） | `node_mcp_server_v2.md` |
| 20 | `limit` 默认值（语料区间 20–50 的下界） | `mcp_best_practices.md` §Pagination |
| 100 | `limit` 硬上限 | 工程约定 |
| 32 | 工具名最大字符数 | 工程约定 |
| 10 | 结果门题量 | `evaluation.md` |
| 100 | 评分满分 / 维度权重总和 | 本包评分表（8+20+12+10+12+8+10+5+10+5） |
| 8 | 一票否决条数 | 本包（语料规则归并） |
| 128 | 客户端工具数上限（VS Code） | `microsoft-mcp/AGENTS.md` |
| 4.2.0 | `zod` 最低可用版本 | `node_mcp_server_v2.md` |
| 20 | Node.js 最低版本 | `node_mcp_server_v2.md` |
| 4 | primitive 之外的注解 hint 数 | `mcp_best_practices.md` §Tool Annotations |
| 4 | 评测题约束条数（READ-ONLY / INDEPENDENT / NON-DESTRUCTIVE / IDEMPOTENT） | `evaluation.md` |
