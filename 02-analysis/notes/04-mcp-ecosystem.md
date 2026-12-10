# MCP 生态源码分析：规范、官方 SDK、fastmcp 与生产级组织方式

> 本文基于 `01-corpus/` 补齐后的**真实源码**（官方规范仓库、TS/Python 官方 SDK、PrefectHQ/fastmcp、awslabs、github-mcp-server、inspector）逐条核对既有结论，并给出对 `mcp-authoring` 技能包的修正清单。
> 与 `03-mcp-authoring.md` 的关系：那篇是从**构建指南类文档**（`mcp-builder` 技能、`mcp_best_practices.md`、`evaluation.md`）提炼的"该怎么做"；本篇是**协议规范 + 参考实现**的"实际要求什么"。两者冲突处以本篇（源码）为准，并明确标注哪些是规范硬约束、哪些只是工程建议。

---

## 0. 语料与方法

### 0.1 实际读了什么（文件级）

| 仓库（语料路径） | 读的文件 | 用途 |
|---|---|---|
| `protocol/mcp-spec`（150MB） | `docs/specification/2026-07-28/{index,basic/index,basic/transports/index,server/tools,server/utilities/pagination,changelog}.mdx`；`schema/2026-07-28/schema.json`（`$defs` 程序化提取 required）；`seps/1303-*.md` | 规范硬约束 |
| `mcp-tooling/mcp-ts-sdk`（v2 主线） | `README.md`、`package.json`、`packages/*/package.json`、`packages/server/src/server/mcp.ts`（registerTool/校验/seam）、`server.ts`（缓存字段）、`mcp.examples.ts` | 真实 API 签名 |
| `mcp-tooling/mcp-python-sdk`（mcp 2.x） | `README.md`、`pyproject.toml`、`src/mcp/server/fastmcp.py`、`server/mcpserver/server.py`、`server/mcpserver/utilities/func_metadata.py`、`shared/tool_name_validation.py` | 真实 API + 改名证据 |
| `mcp-tooling/fastmcp`（95MB） | `README.md`（Why FastMCP / Installation）、`pyproject.toml`、`fastmcp_slim/fastmcp/` 目录清单 + `utilities/`、`tools/` 文件名与体积 | 相对官方 SDK 的增量 |
| `mcp-servers/awslabs-mcp`（94MB） | `README.md`（transport 章节）、`DESIGN_GUIDELINES.md`（工具定义/命名规范）、`src/aws-documentation-mcp-server/**`（1 个 server 的 README + `server_aws.py`） | 多 server 共存 |
| `mcp-servers/github-mcp-server`（Go） | `README.md`（toolsets / default / insiders）、`pkg/github/tools.go`、`pkg/github/gists.go` | toolsets 设计 + 工具定义 |
| `mcp-tooling/mcp-inspector`（2018 文件） | `README.md`、`clients/cli/README.md` | 验证与测试 |

### 0.2 明确**未读**的部分（本文不对其下结论）

- `mcp-spec`：`basic/transports/stdio.mdx`、`basic/transports/streamable-http.mdx`（32KB）、`basic/authorization/**`、`server/resources.mdx`、`server/prompts.mdx`、`client/sampling.mdx`、`schema/*/schema.ts`（TS 源真值）、`seps/` 绝大多数、`docs/docs/**`（教程站，非规范）。→ 传输/鉴权细节只取 `transports/index.mdx` + `changelog.mdx` 的**声明级**结论。
- **`01-corpus/mcp-servers/mcp-servers/` 一个文件都没打开**（按任务约束，其信息一律引用 `02-analysis/notes/03-mcp-authoring.md`）。
- `mcp-create-typescript-server` / `mcp-create-python-server`（脚手架仓库）、`awesome-lists/*`：未读（本文不依赖）。
- `fastmcp`：只读 README 与文件清单，**未读** `tools/function_tool.py`（27KB）、`tool_transform.py`（53KB）、`utilities/json_schema_type.py` 实现体 → C 节关于"如何生成 schema"只给结构级判断，不给算法细节。
- `awslabs`：只读 1/64 个 server（`aws-documentation-mcp-server`）；其余 63 个目录名参与统计，实现未读。
- `github-mcp-server`：只读 `gists.go` 1 个工具文件；`inventory` DSL、`--toolsets` 的拼装实现未读。
- `inspector`：只读两份 README，**未读** CLI 源码与 `test-servers/`。
- 语料机读统计（`02-analysis/raw/mcp.json`、`mcp-summary.json`）：直接引用，未自行复算。

### 0.3 版本坐标（后续所有结论都锚定在这里）

| 维度 | 事实 | 来源 |
|---|---|---|
| 规范最新已发布版 | **2026-07-28**（另有 `2024-11-05`/`2025-03-26`/`2025-06-18`/`2025-11-25` 与 `draft/` 并列存档） | `docs/specification/` 目录结构；仓库 `AGENTS.md` 版本规则 |
| 2026-07-28 最大变化 | **删除 `initialize`/`notifications/initialized` 握手，协议改为无状态**，每请求自带 `_meta`（SEP-2575） | `changelog.mdx:14` |
| TS SDK 主线 | 仓库 `main` = **v2**，发布包 `@modelcontextprotocol/server` **2.5.0** / `@modelcontextprotocol/client` 2.5.0；v1 仍是 `@modelcontextprotocol/sdk`，维护至 v2 发布后 ≥6 个月（v2 发布于 2026-07-27） | `README.md:4-7`、`packages/*/package.json` |
| TS SDK 仓库根 manifest | 仍写 `"name":"@modelcontextprotocol/sdk"`、`"version":"2.0.0-alpha.0"`、`"private":true` —— **别拿根 package.json 当发布包名** | `mcp-ts-sdk/package.json` |
| Python SDK | PyPI 包名 `mcp`，**2.x**；`FastMCP` 已改名 `MCPServer`（见 F 节） | `pyproject.toml`、`src/mcp/server/fastmcp.py:1-16` |
| fastmcp | PyPI `fastmcp`，Apache-2.0，Python ≥3.11；FastMCP 1.0 于 2024 年并入官方 Python SDK，现为独立项目 | `fastmcp/pyproject.toml`、`README.md:49` |

---

## A. 协议规范到底要求了什么（2026-07-28）

### A.1 三种 primitive 的必填字段（从 `schema.json` 的 `required` 直接提取）

| 类型（`$defs`） | 必填 | 可选（含关键语义字段） | 来源 |
|---|---|---|---|
| `Tool` | `name`、`inputSchema` | `title`、`description`、`outputSchema`、`annotations`、`icons`、`_meta` | `schema/2026-07-28/schema.json` `$defs.Tool.required` |
| `Prompt` | `name` | `title`、`description`、`arguments`、`icons` | `$defs.Prompt.required` |
| `Resource` | `name`、`uri` | `title`、`description`、`mimeType`、`size`、`annotations`、`icons` | `$defs.Resource.required` |
| `ResourceTemplate` | `name`、`uriTemplate` | 同 Resource（无 `uri`/`mimeType`/`size`） | `$defs.ResourceTemplate.required` |
| `CallToolResult` | **`content`**、`resultType` | `structuredContent`、`isError`、`_meta` | `$defs.CallToolResult.required` |
| `ListToolsResult` | **`tools`、`ttlMs`、`cacheScope`、`resultType`**（反过来 `nextCursor` 是*可选*的） | — | `$defs.ListToolsResult.required` |
| `PaginatedRequestParams` | **`_meta`**（分页请求也必须带 `_meta`） | `cursor` | `$defs.PaginatedRequestParams.required` |

三个反直觉点（后文 G 节重复强调）：
1. **`content` 永远必填**，即使你只返回 `structuredContent`；
2. **`tools/list` 的响应必须带 `ttlMs` 和 `cacheScope`**（`changelog.mdx:36`，SEP-2549 把 `CacheableResult` 变成必需），不是可选优化；
3. `description` 是**可选**字段（规范层面）——但 SDK/生态实践都把它当必填来写（见 B.3）。

### A.2 `inputSchema` 的硬约束

| 约束 | 措辞 | 来源 |
|---|---|---|
| 根必须 `type:"object"` | "Tool arguments are always JSON objects, so `type: "object"` is **required** at the root." | `schema.json` `$defs.Tool.properties.inputSchema.description` |
| 必须是合法 JSON Schema 对象，不能是 `null` | "**MUST** be a valid JSON Schema object (not `null`)" | `server/tools.mdx:298` |
| 方言默认 2020-12 | 无 `$schema` 时按 2020-12；实现 **MUST** 支持 2020-12 | `basic/index.mdx:253-292` |
| 允许任意 2020-12 关键字 | 组合关键字（`oneOf/anyOf/allOf/not`）、条件、`$ref`/`$defs` 都可以 | `changelog.mdx:49-52`（SEP-2106） |
| 组合关键字的陷阱 | 分支里的**类型约束不生效**（不匹配的分支与"类型错"不可区分），应在根声明 `properties`，分支只做 `required` 断言 | `schema.json` inputSchema.description |
| `x-mcp-header` | 属性级注解，把参数镜像成 HTTP 头 `Mcp-Param-{name}`；仅 string/integer/boolean；同一 schema 内大小写不敏感唯一；客户端遇违规 **MUST** 从 `tools/list` 结果中剔除该工具 | `server/tools.mdx:339-407` |
| 无参数工具写法 | 推荐 `{"type":"object","additionalProperties":false}`，或 `{"type":"object"}` | `server/tools.mdx:299-301` |
| `$ref` 安全 | **MUST NOT** 自动解引用网络 URI；可选模式默认关闭且要 allowlist | `basic/index.mdx:299-310` |

### A.3 `outputSchema` 与 `structuredContent` 的真实关系

| 规则 | 强度 | 来源 |
|---|---|---|
| `outputSchema` 是**可选**的、任意合法 2020-12 schema | — | `schema.json` `$defs.Tool.properties.outputSchema` |
| 根**不必是 object**，可以是 array（规范给了 `list_users` 例子） | — | `server/tools.mdx:583-629` |
| 提供 outputSchema 后，服务端 **MUST** 返回符合它的结构化结果 | MUST | `server/tools.mdx:519` |
| 客户端 **SHOULD** 校验结构化结果 | SHOULD | `server/tools.mdx:520` |
| `structuredContent` 可以是**任意 JSON 值**（object/array/string/number/boolean/null） | — | `server/tools.mdx:503` |
| 返回结构化内容时 **SHOULD** 同时把序列化 JSON 放进一个 TextContent | SHOULD（非 MUST） | `server/tools.mdx:505` |
| `structuredContent` 与 LLM 的"structured outputs"无关 | 澄清 | `server/tools.mdx:507-512` |

关键推论：**"outputSchema 隐含 `additionalProperties: false`" 在规范里不存在**。`additionalProperties:false` 在 2025-11-25 与 2026-07-28 的规范正文中只出现在"无参数 inputSchema"的示例里（`docs/specification/2025-11-25/server/tools.mdx:455`）。要严格就自己写进 schema。

### A.4 `annotations` 的语义（全是 hint，且默认值方向反直觉）

| 字段 | 类型 | 默认 | 备注 | 来源 |
|---|---|---|---|---|
| `title` | string | — | 展示名优先级：`title` > `annotations.title` > `name` | `schema.json` `$defs.Tool.properties.annotations` |
| `readOnlyHint` | boolean | **false** | 只读工具不写就是 false | `$defs.ToolAnnotations` |
| `destructiveHint` | boolean | **true** | 仅在 `readOnlyHint == false` 时有意义 | 同上 |
| `idempotentHint` | boolean | **false** | 仅在 `readOnlyHint == false` 时有意义 | 同上 |
| `openWorldHint` | boolean | **true** | 访问开放世界（如 web search）为 true | 同上 |

规范对 annotations 的定性极强：
- `ToolAnnotations` 全部是 **hints**，"are not guaranteed to provide a faithful description of tool behavior"；
- 客户端**不得**基于不可信服务端给的 annotations 做调用决策（`schema.json` ToolAnnotations.description）；`server/tools.mdx:309-312` 进一步写 **MUST** 视为不可信，除非服务端可信；`index.mdx:112-118` 把这条列为 Tool Safety 原则。

### A.5 分页：字段名是固定的，且是**协议层**概念

| 项 | 事实 | 来源 |
|---|---|---|
| 请求字段 | `params.cursor`（不透明字符串） | `server/utilities/pagination.mdx:55-66` |
| 响应字段 | `result.nextCursor`（缺省 = 没有更多） | 同上 `:34-51` |
| 页大小 | **服务端**决定，客户端 **MUST NOT** 假设固定页大小 | 同上 `:28-30` |
| 空字符串 | 合法 cursor，**MUST NOT** 当成结束 | 同上 `:102-107` |
| 非法 cursor | 返回 `-32602` | 同上 `:109-111` |
| 适用操作 | `resources/list`、`resources/templates/list`、`prompts/list`、`tools/list` | 同上 `:83-90` |
| 同页必带 | `ttlMs`、`cacheScope` | `changelog.mdx:36` |
| 游标之外 | 规范**没有**规定 `has_more`/`total`/`next_offset`/`next_cursor` —— 那些是**工具自己返回值**里的应用层字段，与协议分页无关 | 全文无此字段 |

### A.6 传输与鉴权要点

| 项 | 事实 | 来源 |
|---|---|---|
| 标准传输只有两种 | stdio（newline-delimited JSON-RPC over 子进程 stdio）、Streamable HTTP（单端点 POST，JSON 或请求级 SSE 流） | `basic/transports/index.mdx:18-22` |
| 消息编码 | JSON-RPC 2.0，**MUST** UTF-8 | `:29-30` |
| 方向限制 | 服务端**不再发起** JSON-RPC 请求，客户端不发响应（采样等能力被重构掉） | `:32-36` |
| 元数据位置 | 全部在消息体 `_meta.io.modelcontextprotocol/*`；绑定层**MAY**镜像到 HTTP 头，body 是唯一真值 | `:38-50` |
| 取消语义按绑定不同 | stdio 发 `notifications/cancelled`；HTTP 关闭响应流 | `:52-58` |
| HTTP 头（2026-07-28 新增强制） | POST 请求需带 `Mcp-Method`、`Mcp-Name`（SEP-2243） | `changelog.mdx:35` |
| 鉴权适用范围 | HTTP 传输 **SHOULD** 遵循 Authorization 规范；**STDIO SHOULD NOT**，改为从环境取凭据 | `basic/index.mdx:221-229` |
| 每请求必带 | `io.modelcontextprotocol/protocolVersion`（必需）、`clientCapabilities`（必需）、`clientInfo`（SHOULD）；缺失 → `-32602` + HTTP 400 | `basic/index.mdx:374-386` |
| 能力越权 | 需要未声明的客户端能力时返回 `-32021 MissingRequiredClientCapability`（HTTP 400） | `basic/index.mdx:388-393` |
| 错误码分区 | `-32000..-32019` legacy（禁新用）；`-32020..-32099` 规范保留（`-32020` HeaderMismatch、`-32021`、`-32022` UnsupportedProtocolVersion）；`-32002` 已废弃改 `-32602` | `basic/index.mdx:109-155` |
| `resultType` | 结果必须带 `resultType`；`"complete"` / `"input_required"`；**缺失时客户端 MUST 当作 complete**（兼容旧服务器） | `basic/index.mdx:73-85` |

### A.7 无状态化的连带结论（对工具设计有直接影响）

`server/tools.mdx:688-741`「Stateful Tools」给了官方答案：协议**没有** session 概念，服务端不能靠连接隐式关联系列调用；需要跨调用状态时，用**显式 handle**：创建型工具返回 `basket_id`，后续工具把它当参数收。规范同时给了四条 handle 设计建议：鉴权（handle 是名字不是 capability，每次调用都要校验授权）、不透明性、生命周期（把过期规则写进创建工具的 description）、过期错误要可恢复。
另外 `basic/index.mdx:182-209` 把这条上升为 **MUST** 级：跨请求状态 **MUST** 由显式标识符引用。

---

## B. 官方 SDK 的真实 API

### B.1 TypeScript：`@modelcontextprotocol/server` v2（2.5.0）

包结构（`packages/*/package.json`）：

| 包 | 版本 | 作用 |
|---|---|---|
| `@modelcontextprotocol/server` | 2.5.0 | 写 server（`McpServer`、`registerTool`、stdio/HTTP、auth 中间件） |
| `@modelcontextprotocol/client` | 2.5.0 | 写 client |
| `@modelcontextprotocol/core` | 2.5.0 | 协议类型与编解码 |
| `@modelcontextprotocol/server-legacy` | 2.5.0 | 旧世代兼容 |
| `@modelcontextprotocol/{node,express,fastify,hono}` | — | runtime/框架薄适配层（"intentionally thin adapters"） |

最小可运行片段（`README.md:106-132`，逐字结构）：

```ts
import { McpServer } from '@modelcontextprotocol/server';
import { StdioServerTransport } from '@modelcontextprotocol/server/stdio';
import * as z from 'zod/v4';

const server = new McpServer({ name: 'greeting-server', version: '1.0.0' });
server.registerTool(
  'greet',
  { description: 'Greet someone by name', inputSchema: z.object({ name: z.string() }) },
  async ({ name }) => ({ content: [{ type: 'text', text: `Hello, ${name}!` }] })
);
await server.connect(new StdioServerTransport());
```

**`registerTool` 真实签名**（`packages/server/src/server/mcp.ts:1097-1111`）：

```ts
registerTool<OutputArgs, InputArgs>(
  name: string,
  config: {
    title?: string; description?: string;
    inputSchema?: InputArgs;   // Standard Schema（zod v4 / valibot / arktype）或已废弃的裸 ZodRawShape
    outputSchema?: OutputArgs;
    annotations?: ToolAnnotations; icons?: Icon[];
    scopeChallenge?: ScopeChallengeHandler;   // 需 OAuth scope 时触发 step-up
    _meta?: Record<string, unknown>;
  },
  cb: (args, ctx) => ...            // 有 inputSchema 时 (args, ctx)；无 inputSchema 时只有 (ctx)
): RegisteredTool
```

三个易错点：
1. 第三个参数是**回调**，不是 options；不存在 `registerTool(name, cb)` 两参形式；
2. schema 走 **Standard Schema** 规范，不是 SDK 私有 zod（`README.md:49`）；裸 shape `{ field: z.string() }` 仍可用但**已标 `@deprecated`**（`mcp.ts:1112`）；
3. 同名重复注册直接 `throw new Error(\`Tool ${name} is already registered\`)`（`mcp.ts:1141-1143`）。

### B.2 Python：`mcp` 2.x（`MCPServer`，不再是 `FastMCP`）

最小可运行片段（`README.md:47-63`）：

```python
from mcp.server import MCPServer

mcp = MCPServer("Demo")

@mcp.tool()
def add(a: int, b: int) -> int:
    """Add two numbers."""
    return a + b
```

`@mcp.tool()` / `add_tool()` 的真实签名（`src/mcp/server/mcpserver/server.py:618-678`）：
`name=None, title=None, description=None, annotations=None, icons=None, meta=None, structured_output=None`。
`structured_output`（None=按返回注解自动判定 / True=尽量结构化 / False=强制非结构化）是 Python 侧独有的开关。

**必须知道的破坏性变更**：`src/mcp/server/fastmcp.py` 整个文件只有 16 行，作用是抛错——

```text
No module named 'mcp.server.fastmcp'. This is mcp 2.x, where FastMCP was renamed to
MCPServer (from mcp.server.mcpserver import MCPServer) ... or pin 'mcp<2'
```

即 `from mcp.server.fastmcp import FastMCP` 在 mcp 2.x 下**必然 `ModuleNotFoundError`**。

### B.3 「工具名 → schema → handler」的转换链路

| 环节 | TypeScript v2 | Python 2.x |
|---|---|---|
| 工具名 | `registerTool` 第 1 参数；同名重复注册**直接 throw**（`mcp.ts:1141-1143`） | 函数名，或 `name=` 覆盖；同名重复只 **warning 并返回已有工具**（`tools/tool_manager.py:61-65`）——两个官方 SDK 的严格度不同 |
| input schema 来源 | `inputSchema`（Standard Schema）→ `standardSchemaToJsonSchema(..., 'input')`，结果按工具**记忆化**（`mcp.ts:168-171`） | 函数签名 → `func_metadata()` → 动态 pydantic 模型 → `.parameters`；`skip_names` 用于剔除 `Context` 等注入参数（`func_metadata.py:287-332`） |
| description 来源 | **只来自 `config.description`**（JSDoc 不提取） | `description or fn.__doc__ or ""`（`tools/base.py:85`）——**docstring 就是默认 description** |
| output schema 来源 | `outputSchema` → `standardSchemaToJsonSchema(..., 'output')`（`mcp.ts:314-323`） | 返回注解 → 若是 `str/int/list[...]`/`dict[str,T]` 等，**包装成 `{"result": ...}`** 再发（`wrap_output`，`func_metadata.py:226-238`）；`BaseModel`/`TypedDict` 直接用作 schema |
| 入参校验时机 | handler 之前，失败抛 `ProtocolError(InvalidParams)`："Input validation error: Invalid arguments for tool X: ..."（`mcp.ts:406-411`） | handler 之前由 pydantic 校验；失败信息同样是工具错误路径 |
| 出参校验时机 | handler 之后；`isError` 或 `resultType=input_required` 的返回**跳过**校验；否则 `structuredContent === undefined` → "Output validation error: ... no structured content was provided"，不合规 → "Invalid structured content"（`mcp.ts:420-453`） | `convert_result()` 对 `output_model` 做 `validate_python`，再 `model_dump(mode="json", by_alias=True)` 生成 `structured_content`（`func_metadata.py:198-238`） |
| content 兜底 | 结果只给 `structuredContent` 时，SDK **自动补一条 `{"type":"text","text":JSON.stringify(structuredContent)}`**（`mcp.ts:1377-1386`） | `convert_result` 总是先构造 `unstructured_content`（`func_metadata.py:221`） |

---

## C. fastmcp 相对官方 SDK 增加了什么

定位差异一句话：官方 SDK 是**协议实现**（`CLAUDE.md` 第 1 条原则就是 "Minimalism — the SDK should do less, not more"），fastmcp 是**框架**（README:47 "with FastMCP, best practices are built in"）。

### C.1 值得借鉴的三条

| # | 增量 | 源码证据 | 为什么值得 |
|---|---|---|---|
| 1 | **中间件体系**（错误处理 / 日志 / 限流 / 超时） | `fastmcp_slim/fastmcp/server/middleware/`、`utilities/{timeout,token_cache,logging}.py`；`AGENTS.md` 明列 "Error handling, logging, rate limiting" | 这些都是"每个生产 server 都要写一遍"的横切逻辑；官方 SDK 只给 `Middleware` 概念级别的钩子，不给成品 |
| 2 | **工具变换 / 组合**（`tool_transform.py` 53KB、`tools/tool_transform.py`）与 `utilities/inspect.py` | 目录与体积 | 支撑"同一底层能力按不同 surface 暴露不同工具"，正是 A.7 里 handle 式设计的工程化 |
| 3 | **schema/文档工程**：`utilities/{json_schema,json_schema_type,docstring_parsing,pagination}.py`，docstring 直接编译进 MDX 文档 | 目录 + `AGENTS.md` "FastMCP docstrings are automatically compiled into MDX" | 把"docstring 即文档即 description"变成单源，减少漂移（对比 TS v2 的 JSDoc 不提取） |

### C.2 不值得借鉴的三条

| # | 增量 | 原因 |
|---|---|---|
| 1 | **Apps / 交互式 UI**（`fastmcp/apps/`，README:63-67） | 绑定 MCP Apps 扩展（`docs/extensions/apps/`），非核心规范；客户端支持面窄，写进通用技能会造成"看起来必备"的误导 |
| 2 | **Gateway / 企业治理叙事**（README:87-95：SSO、tool-level RBAC、审计、私有 registry） | 这是 Prefect 商业产品的入口文案，不是协议能力；技能包引用会变成软广 |
| 3 | **三层包拆分**（`fastmcp_slim/` + `fastmcp_remote/` + `fastmcp_tasks/` + `fastmcp_events/`、`ts/` 独立 npm 包） | 为多语言/多发行形态付出的结构代价；单 server 项目照搬会制造无谓间接层。官方 SDK 的 `server`/`client` 二分已经够用 |

> 反向提醒：fastmcp 的 `utilities/pagination.py` 与协议层 `cursor/nextCursor` 不是一回事，它服务的是框架自己的列表接口。

---

## D. 生产级组织方式

### D.1 awslabs：64 个 server 如何共存

| 事实 | 证据 |
|---|---|
| **一个 server = 一个目录 = 一个独立 PyPI 包**，`src/` 下 64 个 `*-mcp-server` 目录 | `src/` 列表（`amazon-*`/`aws-*`/`cloudwatch-*`/…）；包名形如 `awslabs.aws-documentation-mcp-server` |
| 分发与启动靠 `uvx`，客户端配置里一行命令 + env | `src/aws-documentation-mcp-server/README.md` 的 `mcpServers` JSON：`"command":"uvx","args":["awslabs.aws-documentation-mcp-server@latest"]` |
| **只支持 stdio**；SSE 已于 2025-05-26 全部移除，Streamable HTTP 还在路线图上 | 顶层 `README.md:105-123`（"The MCP servers in this repository are designed to support stdio only."） |
| 顶层有一份**跨 server 统一的设计规范**：项目结构、入口、包命名与版本、pydantic 模型、Field 描述、工具命名、异步、响应格式、安全、日志、错误处理、测试 | `DESIGN_GUIDELINES.md`（1096 行，含 "MCP Server Design Guidelines" / "Tool Naming Conventions"） |
| 工具定义风格：`@mcp.tool()` **裸装饰器**（名字=函数名，snake_case），第一个参数 `ctx: Context`，每个参数 `Field(description=...)`，返回 pydantic 模型 | `src/aws-documentation-mcp-server/.../server_aws.py:142-157`、`DESIGN_GUIDELINES.md:470-489` |
| **完全没用 annotations**（`readOnlyHint` 等） | 该文件 `@mcp.tool()` 5 处均无 annotations（`server_aws.py:142,212,287,380,645`） |
| 大文档不是"减少条目"，而是**字符级截断 + 续读**：`max_length`（默认 `DEFAULT_MAX_LENGTH`，`gt=0, lt=1_000_000`）+ `start_index`（"useful if a previous fetch was truncated"） | `server_aws.py:146-156`，docstring 里写明 "make another call with start_index set to the end of the previous response"，并建议 >30,000 字符时"够用就停" |
| 错误处理：`await ctx.error(...)` 上报，返回错误形状的模型 | `server_aws.py:128,281,371,500-544` |

### D.2 github-mcp-server：toolsets = 能力分组 + 按需启用

| 设计 | 细节 | 证据 |
|---|---|---|
| 分组单位是 toolset | `--toolsets repos,issues,pull_requests,actions,code_security`，或 `GITHUB_TOOLSETS` 环境变量（**env 优先于 CLI**） | `README.md:452-468` |
| 可单点启用 | `--tools get_gist`，与 toolset **可叠加**（`--toolsets repos,issues --tools get_gist` = 两组 + 1 个） | `README.md:470-496` |
| 特殊组 | `all`（全开）、`default`（不指定时的默认：`context,repos,issues,pull_requests,users`），且 `default` 可被"追加"（`default,stargazers`） | `README.md:531-563` |
| 亦覆盖 resource/prompt | "Toolsets are not limited to Tools. Relevant MCP Resources and Prompts are also included where applicable." | `README.md:446` |
| 灰度通道 | `--insiders` / `GITHUB_INSIDERS=true` 提供实验工具 | `README.md:565-588` |
| metadata 结构 | `inventory.ToolsetMetadata{ID, Description, Icon, Default, InstructionsFunc}`，每个 toolset 自带描述、Octicon 图标、是否默认、以及可生成指引文本的钩子 | `pkg/github/tools.go:22-40` |
| 工具定义形态 | `NewToolWithSchemaOptions(toolset, mcp.Tool{...}, scopes.NoScopes(), inventory.TypedSchemaOptions{ValidationInputSchema: relaxedPaginationValidationSchema(inputSchema)}, handler)` | `pkg/github/gists.go:36-50` |
| 三个可借鉴细节 | ① `Description: t("TOOL_LIST_GISTS_DESCRIPTION","List gists for a user")` —— **描述走 i18n 翻译表**；② `Annotations{Title: t(...), ReadOnlyHint: true}`；③ 工具同时带 `OutputSchema`（`gistListOutputSchema()`）、OAuth scopes、以及**独立于展示 schema 的校验 schema**（`ValidationInputSchema` 放宽分页参数） | `pkg/github/gists.go:39-49` |

这套设计的直接含义：**大而全的 server 不是靠"工具少"来控制上下文，而是靠"分组 + 默认集 + 按需启用"**。这与「一个 server 20 个工具以内」这类经验法则不同——GitHub 的做法是在同一个二进制里解决上下文预算。

### D.3 命名现实：780 个真实工具名里三种风格并存

机读统计（`02-analysis/raw/mcp.json`、`mcp-summary.json`）与源码对照：

| 仓库 | 工具数 | 命名分布 | 源码印证 |
|---|---|---|---|
| mcp-ts-sdk | 281 | kebab 143 / camel 111 / snake 27 | 官方示例本身用 kebab：`'calculate-bmi'`、`'greet'`（`mcp.examples.ts:35`、`README.md:116`） |
| awslabs-mcp | 175 | snake 80 / kebab 39 / other 49，动词开头 51% | DESIGN_GUIDELINES 明确"推荐 snake_case，但**接受 kebab/PascalCase**，只要求**同一 server 内一致**"（`:504-538`） |
| fastmcp | 148 | snake 82 / camel 65 | — |
| mcp-python-sdk | 132 | camel 77 / snake 51 | — |
| mcp-servers | 44 | snake 25 | —（按约束未读该仓库；引自 `03-mcp-authoring.md`） |

**规范实际只要求这些**（`server/tools.mdx:314-325`，SEP-986）：
- 长度 SHOULD 1–128；大小写敏感；字符集 SHOULD 仅 `A-Za-z0-9_-.`；同一 server 内 SHOULD 唯一；SHOULD NOT 含空格/逗号/其他特殊字符。示例里同时给了 `getUser`、`DATA_EXPORT_v2`、`admin.tools.list` 三种风格。
- 跨 server 重名**由客户端负责**消歧：`server/tools.mdx:327-337` 说聚合多个 server 的客户端 **MAY** 撞名、**SHOULD** 用 server 标识前缀区分，并明确 `serverInfo.name` 不保证唯一、**SHOULD NOT** 依赖它消歧。

所以「必须 snake_case + 必须服务前缀 + 必须动词开头」的差距是：
1. **snake_case 不是规范要求**，是社区/Python 习惯；官方 TS 示例用 kebab，awslabs 明文接受三种。
2. **服务前缀不是规范要求**，是"聚合场景下由客户端做"的消歧问题；awslabs 的实践恰恰是**不加前缀**（`read_documentation`、`search_table`），改用"一个 server 只服务一个 AWS 域"来隔离命名空间。
3. **长度上限有两种**：规范 128，awslabs 内部更严（全限定名 ≤64，理由是"some MCP clients add prefixes/suffixes"，`DESIGN_GUIDELINES.md:496,537`）。
4. 真正被 SDK 强制的只有两件事：Python SDK 对非法名**只 warning 不拒绝**（`shared/tool_name_validation.py:97-112`，正则 `^[A-Za-z0-9._-]{1,128}$`）；TS SDK 只强制"同名不能重复注册"。

**结论**：命名规则应该改写成"**规范底线（1–128 / `A-Za-z0-9_-.` / 同 server 唯一）+ 组织内一致性（同一 server 一种风格）+ 聚合场景显式前缀**"三层，而不是一条"必须 snake_case + 服务前缀"的教条。

---

## E. 验证与测试

### E.1 Inspector：四种形态，一套包

| 形态 | 命令 | 证据 |
|---|---|---|
| Web（默认） | `npx @modelcontextprotocol/inspector` | `mcp-inspector/README.md:14-18` |
| CLI（可脚本化 / CI） | `npx @modelcontextprotocol/inspector --cli node build/index.js --method tools/list` | `clients/cli/README.md:11-45` |
| TUI | `npx @modelcontextprotocol/inspector --tui` | `README.md:18` |
| mcpdo（实验） | `npx -p @modelcontextprotocol/inspector mcpdo --help` | `README.md:16-20` |

CLI 验证流程要点（`clients/cli/README.md`，均为真实 flag）：

| 目的 | 命令片段 |
|---|---|
| 列出工具 | `--method tools/list` |
| 调工具 | `--method tools/call --tool-name mytool --tool-arg key=value --tool-arg 'options={"format":"json"}'`（`--tool-arg` 可重复，值按该工具 `inputSchema` 做类型化）`[README:139]` |
| 机器可读输出 | `--format json`：把任意 method 的输出包成单一 stdout 信封，"no banners"，App 工具与进度条也不会污染 `[README:326]` |
| **schema 可移植性检查** | `--method tools/list --strict`：报告工具 schema 的可移植性问题，细节对应 **exit code 6** `[README:153,287-290]` |
| 远程 server | 路径以 `/mcp` 或 `/sse` 结尾自动推断传输；否则必须显式 `--transport http|sse`，且 `--transport stdio` 与 URL 组合会被**拒绝**而不是按优先级解析 `[README:60-70]` |
| 用配置文件 | `--config path/to/config.json --server myserver` |

> 注意 `--strict` 是 v2 才有的能力（v1 无此语义）；它在 CI 里比"人眼看 Web UI"可靠得多。

### E.2 SDK 自带的测试工具

| 手段 | 用法 | 证据 |
|---|---|---|
| Python：内存内 `Client(server)` | "an in-memory `Client(server)` is usually the cleanest approach"，见 `tests/client/test_client.py` | `mcp-python-sdk/AGENTS.md` 测试章节 |
| Python：`mcp dev`（= 拉起 Inspector） | `uv run mcp dev server.py` | `mcp-python-sdk/README.md:71` |
| Python：HTTP 起法 | `uv run mcp run server.py --transport streamable-http` | `README.md:85` |
| TS：examples 自验证 | `examples/` 是"runnable, self-verifying client/server example pairs (one story per directory)" | `mcp-ts-sdk/README.md:141` |
| TS：单测骨架 | `packages/server/test/**`（vitest）、`test/helpers/ensureBuilt.ts` | 目录 |
| **官方一致性测试** | 2026-07-28 的新特性必须有对应 conformance 测试；CI 通过 `.github/workflows/conformance.yml` 跑独立仓库 `modelcontextprotocol/conformance` | `mcp-python-sdk/AGENTS.md` |

### E.3 如何验证 `outputSchema` 正确（可执行清单）

1. **`tools/list` 里 schema 合法**：根是 `type:"object"`（input）/ 任意合法 schema（output），方言或默认 2020-12（A.2、A.3）。
2. **必有 `structuredContent`**：声明了 outputSchema 的成功结果必须带，否则 TS v2 直接 `-32602`（`mcp.ts:439-444`）。断言这一点的最小测试：用内存 client 调一次，期望 `result.structuredContent` 非 undefined。
3. **负例测试**：故意返回 schema 外的形状，断言得到 `Output validation error: Invalid structured content for tool X`（`mcp.ts:448-452`）——这验证了"schema 真的生效"，而不是"声明了但没人管"。
4. **`isError` 分支不受约束**：错误结果的 `structuredContent` 不校验（`mcp.ts:431-433`），所以"错误也返回同一模型"的写法是允许的，但别指望被校验。
5. **Python 侧等价检查**：断言 `result.structured_content` 的键名是 **alias/线上名**（`model_dump(by_alias=True)`，`func_metadata.py:234-236`）；标量返回会被包成 `{"result": ...}`，别把 `{'result': 3}` 当 bug（`README.md:99`）。
6. **CI 级**：`inspector --cli <target> --method tools/list --strict`，非 0（含 6）= schema 可移植性问题。
7. **跨版本回归**：2026-07-28 的 `resultType`/`ttlMs`/`cacheScope` 与 2025 世代不兼容，SDK 内部按请求版本填充（见 G-3），自测时至少要覆盖一次"旧版对端"路径。

---

## F. 对 `mcp-authoring` 技能包的修正清单

> 左侧"现在写的"引自 `02-analysis/notes/03-mcp-authoring.md`（即技能包的内容来源）。判定分三档：**必须改**（与源码冲突）/ **需改写**（结论对但表述或依据错）/ **确认无误**。

| # | 位置 | 现在写的是什么 | 源码证据 | 判定与改法 |
|---|---|---|---|---|
| F1 | D.2 Python 骨架 | `from mcp.server.fastmcp import FastMCP`（v1 写法） | `mcp 2.x` 的 `src/mcp/server/fastmcp.py:1-16` 是**故意抛 `ModuleNotFoundError`** 的墓碑文件，指向 `mcp.server.mcpserver.MCPServer`；README 示例为 `from mcp.server import MCPServer` | **必须改**。默认写 `from mcp.server import MCPServer` + `@mcp.tool()`；若要用 `FastMCP` 这个名字，必须显式说明"那是 PyPI 独立包 `fastmcp`（Apache-2.0, ≥3.11），不是官方 `mcp`"，并警告两者不可混用 |
| F2 | B.1 命名 | "**必须** snake_case + 服务前缀 + 动词开头"，反例表把 `searchUsers`、`send_message` 判为"违反" | 规范只要求 1–128 字符、大小写敏感、字符集 `A-Za-z0-9_-.`、同 server 唯一（`server/tools.mdx:314-325`）；官方 TS 示例用 kebab `'calculate-bmi'`；awslabs 明文"推荐 snake_case，但接受 kebab/Pascal，只要 server 内一致"（`DESIGN_GUIDELINES.md:504-521`）；跨 server 撞名由客户端加前缀解决（`tools.mdx:327-337`）；780 个真实工具中三种风格并存 | **必须改**。改成三层：① 规范底线（硬性字符集/长度/唯一性）；② 组织一致性（同一 server 一种风格，选 snake_case 作默认）；③ 聚合场景才谈前缀（且是客户端责任）。把"违反规范"改为"降低可读性/一致性风险" |
| F3 | B.6 分页契约 | 把 `has_more` / `next_offset` / `total_count` 当成分页"字段名固定下来"，与协议分页混为一谈 | 协议层分页字段只有 `params.cursor` / `result.nextCursor`，且 cursor **MUST** 当不透明、空串合法、非法 cursor → `-32602`（`server/utilities/pagination.mdx`）；`ttlMs`/`cacheScope` 是**同页必填**（`changelog.mdx:36`、`schema.json ListToolsResult.required`）；规范里没有 `has_more`/`total`/`next_offset` | **必须改**。拆成两张表：「协议层（tools/list 等）= cursor/nextCursor + ttlMs/cacheScope，客户端 opaque」与「工具返回值层（应用自定义）= offset/limit/has_more/next_offset，可自由设计但要同 server 一致」。删掉"`next_cursor`"这种既不规范也不统一的混写 |
| F4 | C.1 CHARACTER_LIMIT | 以"v2 原文"口吻当成 SDK/规范事实："Cap responses with a `CHARACTER_LIMIT` (25,000 characters is a good default)" | 全语料检索：`CHARACTER_LIMIT` **只出现在** `skills/anthropics-skills/skills/mcp-builder/reference/{node_mcp_server.md,node_mcp_server_v2.md,python_mcp_server.md,mcp_best_practices.md}`（及 composio 同名副本），**规范、两个官方 SDK、fastmcp、awslabs、github-mcp-server 全部没有**。反面实践：awslabs 用 `max_length`+`start_index` 做**字符级截断并可续读**（`server_aws.py:146-156`） | **必须改**为「工程建议（来自 mcp-builder 参考文档，非规范）」；同时补一句"另一种被大厂采用的做法是 max_length + start_index 续读"，不要把"绝不做字符截断"写成铁律 |
| F5 | C.4.3 | "`outputSchema` **隐含** `additionalProperties: false`" | 规范没有这句话；`additionalProperties:false` 在正文只出现在"无参数 inputSchema"示例（`2025-11-25/server/tools.mdx:455`、`2026-07-28/server/tools.mdx:299-301`）；`outputSchema` 只约束"是合法 2020-12"（`schema.json Tool.properties.outputSchema`） | **必须改**。改成"规范不隐含，需要严格就自己写 `additionalProperties:false`；`UserSchema.parse()` 仍是最省事的严格化手段" |
| F6 | C.4.1 | "有 `structuredContent` 时**必须**同时把同一份 JSON 放进 text block（spec SHOULD）" | 规范是 **SHOULD**（`server/tools.mdx:505`），且两个官方 SDK 都**自动兜底**：TS v2 只给 structuredContent 时自动镜像成 text（`mcp.ts:1377-1386`）；Python `convert_result` 总是先造 unstructured_content（`func_metadata.py:221`） | **需改写**。改为"SHOULD；SDK 会自动镜像，手写重复文本只在需要自定义文本呈现时才必要（TS 可用 `ToolResultFor` 显式给 `content`）" |
| F7 | B.4.2 | "schema 校验失败……客户端直接拿到 `isError: true` 的 'Input validation error: Invalid arguments for tool ...'" | TS v2 在 schema 层抛的是 **协议错误 `-32602`（`ProtocolError(InvalidParams)`）**，不是 `isError`（`mcp.ts:406-411`）；规范把"输入校验错误"列在**工具执行错误**（`isError:true`，`server/tools.mdx:765-786`），两者只在"业务语义错"上重合 | **必须改**。给出真实分界：**JSON Schema 结构错 → -32602（SDK 拦截，模型看不到）**；**业务规则错（日期在未来、ID 不存在）→ 自己返回 `isError:true`（模型能看到并自纠，SEP-1303 的全部动机就在这里）**。这是 SEP-1303（Final）想要而 SDK 结构层没覆盖的那一半 |
| F8 | B.3 description | "JSDoc comments are not extracted"（TS）—— 正确 | `registerTool` 的 description 只来自 `config.description`；Python 侧 `func_doc = description or fn.__doc__ or ""`（`tools/base.py:85`） | **确认无误**，但**需补齐**：加上"Python 侧 docstring **是** description 的来源，TS 侧不是"这条不对称，否则读者会以为两边行为一致 |
| F9 | C.4.2 | "`outputSchema` 只声明在永远返回 JSON 的工具上" | 校验失败即 `-32602`；`isError` / `input_required` 结果跳过校验（`mcp.ts:420-453`）；且 outputSchema 根**可以是 array**（`server/tools.mdx:583-629`），TS 还为旧对端包装非对象根（`mcp.ts:314-323`） | **确认无误**，**需补一条**：outputSchema 不必是 object，返回数组/标量也合法（Python 标量会被包成 `{"result":...}`） |
| F10 | D.1 TS 骨架 | `@modelcontextprotocol/server` + `createMcpHandler`/`serveStdio` + `@modelcontextprotocol/express`/`node` + `zod/v4` | 全部存在：`packages/server/src/server/{createMcpHandler.ts,serveStdio.ts}`、`packages/middleware`（`node/express/fastify/hono`）、schema 走 Standard Schema（`README.md:49`）；发布包 2.5.0 | **确认无误**。**需补**：① 仓库根 `package.json` 是 `@modelcontextprotocol/sdk@2.0.0-alpha.0` 且 `private:true`，别当发布包名；② v1 用户仍可能是 `@modelcontextprotocol/sdk`，需给迁移一句话；③ zod 的说法收敛成"zod v4（Standard Schema）"，别写死小版本号（仓库用 catalog 锁，未在包内声明 `^4.2.0`） |
| F11 | annotations 用法 | 示例写全四个 hint（`readOnlyHint:true, destructiveHint:false, idempotentHint:true, openWorldHint:true`） | 默认值是**反向**的：`destructiveHint` 默认 **true**、`openWorldHint` 默认 **true**、`idempotentHint`/`readOnlyHint` 默认 false；且全是 hint，客户端 **MUST** 视为不可信（`schema.json ToolAnnotations`、`tools.mdx:309-312`） | **确认无误**，**需补**：说明"为什么四个都写"——因为不写时默认值对只读工具是**不利**的（destructive=true/openWorld=true）；并注明 annotations 不是安全边界 |
| F12 | 分页/缓存 | 未提及 `ttlMs`/`cacheScope` | `ListToolsResult.required = [tools, ttlMs, cacheScope, resultType]`；TS SDK 默认填 `ttlMs:0`、`cacheScope:'private'`，可用 `cacheHints` / per-resource `cacheHint` 覆盖，非法值构造期抛 `RangeError`（`server.ts:112-130`） | **需新增**。用高层 SDK 自动有；自己写 lowlevel 的 `tools/list` 必须填，否则不合规 |
| F13 | 传输/鉴权 | 若把 `initialize` 握手/`sampling`（服务端发起请求）写成现实 | 2026-07-28 **删除 initialize**、服务端**不再发起 JSON-RPC 请求**（`changelog.mdx:14`、`transports/index.mdx:32-36`）；STDIO 场景 `SHOULD NOT` 用 OAuth，从环境取凭据（`basic/index.mdx:221-229`） | **需检查技能包是否含 2025 世代描述**；若含，标为"2025-06-18/2025-11-25 世代"，并给出 2026-07-28 的无状态版本对照 |

---

## G. 十条「只有读了源码才知道」的结论

1. **2026-07-28 删掉了 `initialize` 握手**，协议改成无状态、每请求自带 `_meta.io.modelcontextprotocol/{protocolVersion,clientCapabilities}`，缺任一者返回 `-32602` + HTTP 400。—— `docs/specification/2026-07-28/changelog.mdx:14`、`basic/index.mdx:374-386`
2. **`tools/list` 响应里 `ttlMs` 与 `cacheScope` 是必填**（`CacheableResult`）。TS v2 的默认行为是给 2026 世代填 `ttlMs:0 / cacheScope:'private'`（"Responses to 2025-era requests are never affected"），并可用构造参数 `cacheHints`（per-operation，另有 `registerResource(..., {cacheHint})` 逐字段优先）改写；非法值在构造期抛 `RangeError`。—— `schema.json` `$defs.ListToolsResult.required`、`packages/server/src/server/server.ts:112-130`
3. **`CallToolResult.content` 永远必填**；但只返回 `structuredContent` 时 TS v2 会**自动**把结构化值序列化成一条 text block 补上。—— `schema.json` `$defs.CallToolResult.required`、`packages/server/src/server/mcp.ts:1377-1386`
4. **`outputSchema` 的根可以是数组**，规范直接给了 `list_users` 的 array 例子；TS v2 还专门为不支持该演进的旧对端把非 object 根**包一层**（SEP-2106 legacy interop）。—— `server/tools.mdx:583-629`、`mcp.ts:314-323`
5. **结构校验失败在 TS v2 走协议错误 `-32602`**（`ProtocolError(InvalidParams)`），不是 `isError` 结果；只有业务语义错才该由 handler 自己返回 `isError:true`。—— `mcp.ts:402-415`、`server/tools.mdx:765-790`
6. **`structuredContent` 的存在性判定必须用 `=== undefined`**，因为 `null`/`0`/`false`/`""` 都是合法的结构化输出；源码里对此有一条显式注释，说明"这不是把校验放宽"。—— `mcp.ts:435-447`
7. **Python SDK 2.x 把 `FastMCP` 改名为 `MCPServer`**，并特意留了一个只负责抛 `ModuleNotFoundError` 的 `mcp/server/fastmcp.py` 来指路，因为裸的 "No module named" 让 v1 代码无从判断是"版本不对"。—— `src/mcp/server/fastmcp.py:1-16`
8. **Python SDK 对非法工具名只 warning 不拒绝**：正则 `^[A-Za-z0-9._-]{1,128}$`，超长/含空格/含非法字符都只是日志警告，"Tool registration will proceed"。—— `src/mcp/shared/tool_name_validation.py:21,97-112`
9. **awslabs 的 64 个 server 全是 stdio-only，SSE 已整体移除**，且大文档的官方解法是 `max_length` + `start_index` 的**字符级续读**（docstring 里直接教模型"把 start_index 设成上次响应的末尾"），而不是只靠减少条目。—— `mcp-servers/awslabs-mcp/README.md:113-119`、`src/aws-documentation-mcp-server/.../server_aws.py:146-206`
10. **github-mcp-server 把"工具描述"做成了 i18n 查表**（`t("TOOL_LIST_GISTS_DESCRIPTION", ...)`），并为每个工具配 OAuth scopes、输出 schema，以及一份**独立于展示 schema 的校验 schema**（`ValidationInputSchema: relaxedPaginationValidationSchema(inputSchema)`）。—— `pkg/github/gists.go:36-50`

> 补充两条容易漏的：Python 侧 `wrap_output` 会把标量返回包成 `{"result": ...}`（所以 README 里 `structured_content` 打印 `{'result': 3}` 是设计而非 bug，`func_metadata.py:226-238`）；Python SDK 的 2026-07-28 新特性必须有独立 conformance 仓库里对应测试才算完成（`mcp-python-sdk/AGENTS.md`）。
