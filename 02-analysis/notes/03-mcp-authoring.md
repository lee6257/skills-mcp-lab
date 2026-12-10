# MCP 服务器创作方法论：从官方构建指南提炼的实证规则

> 语料：`skills-mcp-lab/01-corpus/skills/anthropics-skills/skills/mcp-builder/`（SKILL.md + 4 篇 reference + 2 个 scripts）为主，`01-corpus/mcp-servers/microsoft-mcp/` 生产实现为旁证。术语保留英文（Tool / Resource / Prompt / Streamable HTTP / stdio / outputSchema / structuredContent / annotations）。

## 0. 语料边界与证据分级

| 级别 | 来源 | 作用 |
|---|---|---|
| S（规范要求） | `SKILL.md`、`reference/mcp_best_practices.md`、`reference/evaluation.md`、`reference/python_mcp_server.md`、`reference/node_mcp_server_v2.md`、`reference/node_mcp_server.md` | 硬规则、检查清单、评分标准来源 |
| A（可执行判据） | `scripts/evaluation.py`、`scripts/connections.py`、`scripts/example_evaluation.xml` | 评分如何被量化（accuracy / tool calls / 报告字段） |
| B（生产旁证） | `mcp-servers/microsoft-mcp/`：`servers/Template.Mcp.Server/server.json`、`mcpb/manifest.json`、`servers/Azure.Mcp.Server/perf/.../ToolCountMeasurement.cs`、`AGENTS.md` | 分发元数据、工具面成本度量、参数命名实证 |
| 缺失（须声明） | `01-corpus/mcp-tooling/mcp-python-sdk`（0 文件）、`01-corpus/protocol/mcp-spec`（0 文件） | 任务书要求的 SDK README / examples 与 spec 的 tools、transports 章节**未克隆到工作区**。故协议层结论全部回溯自 mcp-builder 文档原文与生产实现，不引用未读材料。 |

**第一性原理（`evaluation.md` L32 意译）**：MCP 服务器的质量不是"工具实现得多全面"，而是"这些实现（input/output schema、description、功能边界）能否让**没有任何额外上下文、只能访问该 MCP 服务器**的 LLM 回答真实且困难的问题"。后文规则都是它的推论——不提升"零上下文 LLM 的任务成功率 / token 效率"的设计都是坏设计。
**四条硬性约束**：① stdio 的 stdout 是协议通道，一个 `console.log` 就毁掉 JSON-RPC 流；② `description` 是模型唯一的决策依据，必须 narrow and unambiguous；③ 列表类 Tool 必须有 `limit` + 分页元数据，默认 20 条（可接受 20–50）；④ 响应必须有不超 `CHARACTER_LIMIT`（25000 字符）的自我裁剪，且"减项不截字"。

## A. 设计决策树：Tool / Resource / Prompt、stdio / Streamable HTTP、单 / 多服务器

### A.1 三种 primitive 的判定树
```
一个能力该不该进 MCP 服务器？以什么形态进？
├─ 有副作用（写、删、发消息）？ ─────────────────────────────► Tool
├─ 需模型自主决策"该不该调、用什么参数"？ ───────────────────► Tool
├─ 参数空间复杂（多字段、互斥、需校验/业务逻辑/组合）？ ─────► Tool
├─ 只是让客户端把一段上下文附件式读进会话（静态/半静态、URI 可寻址）？ ► Resource
├─ 由"人"按名字一键触发、本质是提示词模板？ ─────────────────► Prompt
└─ 以上都不是（人类看的文档、构建脚本、CI 配置） ───────────► 不进服务器
```

| 维度 | Tool | Resource | Prompt |
|---|---|---|---|
| 触发者 | 模型（tool_choice 循环内） | 客户端应用（用户点选/自动附加） | 用户（斜杠命令式） |
| 副作用 | 允许（用 annotations 标注） | 必须只读 | 无副作用 |
| 参数 | JSON Schema 全约束 | URI template 变量，简单 | `argsSchema`，可自动补全 |
| 返回 | `content[]` + 可选 `structuredContent` | `contents[]`（按 mimeType） | `messages[]` |
| 错误通道 | `isError: true` 的 tool result | 只能抛 `ProtocolError` / `ResourceNotFoundError` | 只能抛 `ProtocolError` |
| 常见误用 | 把 20 个 REST 端点一比一包成 20 个 Tool | 把需要计算/过滤的东西做成 Resource | 把工作流写死成 Prompt 而非交给模型编排 |

证据：v2 原文 "Resources expose read-only data at a URI that the client application reads and attaches as context. Prompts are message templates a user invokes by name. Tools are for anything the model should call, including operations with side effects."；Python 指南 "Resources: For data access with simple parameters (URI templates)；Tools: For complex operations with validation and business logic"。
**三条推论**：① Resource 不参与模型决策循环，**不要指望用 Resource 表达"模型应主动去查的东西"**，那必须做成 Tool；② Resource 的 URI 变量一旦变成文件路径，必须 `realpath` 后校验根目录白名单（v2："If a template variable becomes a filesystem path, resolve it with `realpath` and reject anything outside your root before reading"）；③ Resource/Prompt 回调**没有 `isError` 通道**，不能像 Tool 那样把错误当可读文本返回。

### A.2 传输决策：stdio vs Streamable HTTP（含 SSE 定位）

| 判据 | stdio | Streamable HTTP |
|---|---|---|
| 部署位置 | 本地（宿主拉起的子进程） | 远程（云服务/内网服务） |
| 客户端数 | 单用户、单会话 | 多客户端并发 |
| 复杂度 | 低（无网络配置、无鉴权） | 中（Host/Origin 校验、OAuth、会话策略） |
| 实时推送 | 无 | 有（server→client 通知） |
| 状态 | 可有进程内状态 | 应当无状态（每请求新实例） |
| 鉴权 | 通常无（靠本地进程权限） | 必须（OAuth 2.1 bearer token） |

**五问判定（任一命中即 Streamable HTTP）**：需部署给别人用/团队共享？需多客户端会话？需 server→client 通知（`list_changed`/进度/订阅）？需水平扩容（多副本、无粘性会话）？鉴权必须在传输层完成？
**SSE 的判断**：`mcp_best_practices.md` 原文 "Avoid SSE (deprecated in favor of streamable HTTP)" → **新服务器永不选 SSE**，仅维护既有 SSE 服务器时保留并规划迁移。SSE 仍出现在工具链里（`evaluation.py -t sse`、`connections.py` 的 `MCPConnectionSSE`），那是**兼容旧服务器的评测能力**，不代表可选架构。
**无状态优先**：SKILL.md 推荐 "Streamable HTTP for remote servers, using stateless JSON (simpler to scale and maintain, as opposed to stateful sessions and streaming responses)"。落地形式是 **factory 模式**：`createMcpHandler(createServer)` 每 HTTP 请求调用一次 `createServer()`。

### A.3 单服务器 vs 多服务器的边界

**拆分轴（按优先级）**：① **认证域/授权域**——token 的 audience、scope 不同必须拆（v2：`expectedResource` 只接受签发给本服务器的 token）；② **上游 API 边界**——一个上游服务 = 一个服务器（`github-mcp-server`、`slack-mcp-server`，命名规范本身就是这个约定）；③ **安装粒度**——用户会一起装就放一起；④ **工具面规模**。
**工具面规模的生产实证**：Azure MCP Server 有 100+ tools，为此提供 `--namespace` 过滤、`--mode namespace` 代理、`--mode single` 单工具路由三种收敛模式，`AGENTS.md` 直言动因之一是 "VS Code 128-tool limit"。工具数逼近几十个时，先想"是否需命名空间收敛"，而不是继续堆 Tool。
**工具面成本可度量**：`ToolCountMeasurement.cs` 会实例化整个服务器、统计命令数并用 GPT-4o tokenizer（`o200k_base`）测量 "name + description" 的精确 token 数，还区分 `--count-tools`（仅名字+描述）与 `--mcp-startup`（含每工具 inputSchema 的完整成本）。→ description 冗长 × 工具众多 = 模型还没开始干活就烧掉预算，这是"少而准"的量化依据。

## B. 工具设计规范

### B.1 命名：snake_case + 服务前缀 + 动词开头
`mcp_best_practices.md` §Tool Naming：① **snake_case**（`search_users`、`create_project`）；② **必须带服务前缀**，理由是 "Anticipate that your MCP server may be used alongside other MCP servers"，格式 `{service}_{action}_{resource}`；③ **动词开头**（get/list/search/create/update/delete/export）；④ **具体而非通用**；⑤ **服务器名** Python `{service}_mcp`、Node/TS `{service}-mcp-server`，通用、可从任务描述反推、**不带版本号/日期**。

| 反例 | 问题 | 正例 |
|---|---|---|
| `send_message` | 与任何聊天服务器冲突 | `slack_send_message` |
| `searchUsers` / `SearchUsers` | 违反 snake_case（跨语言工具链不一致） | `example_search_users` |
| `users` / `data` / `query` | 名词、无动作、无法判断何时调用 | `example_search_users` |
| `get_user_info_by_user_id_and_include_teams` | 参数编码进名字，参数演化即破坏兼容 | `example_get_user` + `include` 参数 |
| `tool1`、`helper`、`misc` | 零语义 | 按动词+资源重命名或删除 |

### B.2 粒度：原子操作，而不是 REST 镜像
- `mcp_best_practices.md`："Keep tool operations focused and atomic."；**不等于**"一个 REST 端点一个 Tool"。
- SKILL.md 两个方向一起读："Balance comprehensive API endpoint coverage with specialized workflow tools"、"**When uncertain, prioritize comprehensive API coverage**"（不确定时优先覆盖度，因为 agent 擅长组合原子操作）。
- 过粗判定：description 里出现 "and" 连接的多个独立动作，且失败时无法判断哪一步失败。过细判定：模型需 5 次调用才能完成语义上的一件事，且中间结果对它毫无信息量。
- **不要做** `example_api_call(endpoint, method, body)` 这种网关型万能 Tool——它把 schema 约束全丢了，等于把 REST 文档塞给模型。

### B.3 description 写法："narrow and unambiguous" 如何落地
§Tool Design 原文："Tool descriptions must narrowly and unambiguously describe functionality"、"Descriptions must precisely match actual functionality"。v2 补足可操作性："The `description` is what the model reads to decide when and how to call the tool. Say what it does, what it returns, when to use a sibling tool instead, and give one or two example requests. **JSDoc comments are not extracted**."
**五段式模板**：① 一句话"动词 + 对象 + 范围边界"（不写实现细节、不写端点 URL）；② 返回什么 + 分页语义；③ 何时改用兄弟工具（显式排斥关系）；④ 1–2 个 example request（自然语言 → 参数映射）；⑤ 失败如何恢复（可选，也可放错误文本里）。正例（v2 完整示例结构）：
```text
Search Example users by name or email.
Returns one page of matches. When more matches exist, the result gives next_offset.
Examples:
  - "Find people on the marketing team" -> query="marketing"
Use example_get_user instead when you already have a user ID.
```

| 反例 | 为什么坏 |
|---|---|
| `Searches users.` | 无法区分 search / list / get，模型只能猜 |
| `This tool calls GET /v2/users/search of the Example API.` | 泄漏实现细节，零任务语义 |
| `Get data.` / `Manage users.` | 宽泛到不可判定，模型会误用 |
| 描述说"支持按 team 过滤"但实现忽略了 team 参数 | 违反 "precisely match actual functionality"，最致命的信任破坏 |
| 把 20 个参数全塞进 description 正文 | 参数文档应写在字段 `.describe()`，正文只讲"何时用/返回什么" |

### B.4 参数与 JSON Schema 设计
1. **必填最少化**：只有"缺了就无法构造有意义调用"的才 required，其余给 `.default()`（TS 中有 default 的字段对调用方可选、在 handler 里一定存在）。
2. **约束进 schema，不进 prose**：`min/max/pattern/enum/int` 由 SDK 前置校验；校验失败不进 handler，客户端直接拿到 `isError: true` 的 "Input validation error: Invalid arguments for tool ...: query: Too small: expected string to have >=2 characters"。
3. **`.describe()` 是模型唯一的字段级文档**（v2："the only documentation the model gets for it"），每字段必写并给示例值。
4. **enum 优于自由字符串**：`response_format`、`status`、`sort_by` 一律 enum。
5. **拒绝未知字段**：TS 用 `z.strictObject({...})`（Zod 4），Python 用 `ConfigDict(extra='forbid')`，防止模型幻觉的额外参数被静默忽略。
6. **参数命名面向语义而非上游**（生产实证，microsoft `AGENTS.md`）：用 `subscription` 而非 `subscriptionId`（同时接受 ID 与名字）、用 `resourceGroup` 而非 `resourceGroupName`、资源名用单数（`server` 而非 `serverName`）、去掉无意义 `-name` 后缀。

```typescript
// 一份 schema 同时产出三样：JSON Schema（给客户端）、运行时校验、handler 参数类型
const SearchInput = z.strictObject({
  query: z.string().min(2).max(200).describe("Text to match against user names and emails"),
  limit: z.number().int().min(1).max(100).default(20).describe("Maximum number of users to return"),
  offset: z.number().int().min(0).default(0).describe("Number of matches to skip, for pagination"),
  response_format: z.enum(ResponseFormat).default(ResponseFormat.MARKDOWN)
    .describe("'markdown' for readable text, 'json' for structured data")
});
```
```python
# Python 等价物，注意 pydantic v2 写法（model_config / field_validator / model_dump）
class UserSearchInput(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, validate_assignment=True, extra="forbid")
    query: str = Field(..., description="Search string to match against names/emails", min_length=2, max_length=200)
    limit: int = Field(default=20, description="Maximum results to return", ge=1, le=100)
    offset: int = Field(default=0, description="Number of results to skip for pagination", ge=0)
    response_format: ResponseFormat = Field(default=ResponseFormat.MARKDOWN, description="Output format")
```
**危险参数清单（出现即扣分）**：绝对路径 / `shell` 命令 / SQL 片段 / 任意 URL（SSRF）/ 无上限的 `limit` / `recursive: true` 且无深度上限。

### B.5 返回格式：JSON + Markdown 双通道
§Response Formats："Support both JSON and Markdown formats；JSON for programmatic processing, Markdown for human readability"，Markdown "typically default"。

| 格式 | 面向 | 写法要求 |
|---|---|---|
| `markdown`（默认） | 模型阅读、人类阅读 | 标题+列表；时间戳转人类可读（`2024-01-15 10:30 UTC` 而非 epoch）；显示名带 ID（`@john.doe (U123456)`）；**省略冗余元数据**（只给一个头像 URL，不给全部尺寸） |
| `json` | 程序化处理 | 完整字段与元数据；字段名与类型跨工具一致 |

实现要点：`response_format` 必须是 enum 参数并带默认；Markdown 分支不返回 `structuredContent`（见 C.4 的 outputSchema 约束）。

### B.6 分页契约（字段名固定下来）
§Pagination 原文："Always respect the `limit` parameter"、"Implement pagination: offset or cursor"、"Return pagination metadata: `has_more`, `next_offset`/`next_cursor`, `total_count`"、"Never load all results into memory"、"Default to reasonable limits: 20-50 items is typical"。
```json
{ "total": 150, "count": 20, "offset": 0, "items": ["..."], "has_more": true, "next_offset": 20 }
```
- `total_count` 在文档里也叫 `total`；**同一服务器内必须统一**（有的工具叫 total、有的叫 total_count 是常见不一致）。
- `has_more: false` 时**省略** `next_offset`（而非给 `null`），减少无意义 token。
- Markdown 模式必须在文本尾部追加可执行下一步：`More results: call again with offset=20.`
- 默认值锚点：`limit` 默认 20、`min 1 / max 100`；`offset` 默认 0、`min 0`。

## C. 响应与 token 经济性

### C.1 CHARACTER_LIMIT：减项，不截字
v2 原文："Cap responses with a `CHARACTER_LIMIT` (25,000 characters is a good default). Stay under it by returning **fewer items**, never by cutting text: `next_offset` then points at the first item left out, and the JSON text still matches `structuredContent`. Measure the text the tool sends, not an intermediate value: pretty-printing and the page fields count too."
```typescript
let users = data.users;
let result = render(users);                                // render 同时产出 page 对象与最终发送文本
while (users.length > 1 && result.text.length > CHARACTER_LIMIT) {
  users = users.slice(0, Math.ceil(users.length / 2));      // 对半收缩条目，而非字符串切片
  result = render(users);
}
```
为什么"截字"是错的：截断后的 JSON 不再可解析、Markdown 结构破损、`next_offset` 无法指向"第一个被排除项"，模型会基于残缺数据给出自信的错误答案——比报错更坏。

### C.2 摘要 + 分页优于全量直出
`evaluation.md` 在探索阶段就警告 "BE CAREFUL: SOME TOOLS may return LOTS OF DATA which would cause you to run out of CONTEXT"，并要求 "use the `limit` parameter to limit results (<10)"。反过来说：**好的列表 Tool 必须让调用方能用 `limit` 自保**，评测时模型只需要 5–10 条。
高价值模式：① **首行摘要** `Found 150 users (showing 20)`——先给规模再决定是否翻页；② **聚合优先**——能返回 `count`/`sum`/`top_n` 的不要返回原始明细让模型自己数；③ **字段选择参数**（`fields=["id","name"]`）比"返回全部再裁剪"省一个数量级。

### C.3 大日志 / 大对象：永不直出

| 反模式 | 后果 | 替代设计 |
|---|---|---|
| `get_logs()` 返回整个日志文件 | 一次调用打爆上下文，后续轮次全部失效 | `pattern`（正则/子串）+ `tail_lines`（默认 100）+ `max_bytes` 上限 |
| 返回完整 HTTP 响应体含 headers 与重定向链 | token 浪费在模型永远不用的字段 | 只回 `status` + 关键字段 + 分页 |
| 返回 base64 附件 | 数百 KB 纯噪声 | 返回 `uri`/`path` 引用，让模型按需取 |

### C.4 结构化输出：outputSchema / structuredContent 的正确用法
1. 有 `structuredContent` 时，**必须**同时把同一份数据以 JSON 序列化后放进 text block（spec SHOULD）。
2. **`outputSchema` 只声明在"永远返回 JSON"的工具上**。原文 "Declare `outputSchema` only on tools whose output is always JSON. With an `outputSchema`, every successful result must include matching `structuredContent`, or the SDK replaces it with an output validation error." → 支持双格式的列表工具**不要**加 `outputSchema`（Markdown 分支没有 structuredContent，必然违约）。
3. `outputSchema` 隐含 `additionalProperties: false`，故 `structuredContent` 必须**由 schema 构造/校验**出来：`UserSchema.parse(raw)` 一举两得（校验上游数据 + 丢掉 schema 外字段）。
4. Python 侧无 `outputSchema` 一等支持时，用返回类型（`TypedDict` / pydantic model）达成同等效果：FastMCP 据返回类型生成 schema 并序列化。

### C.5 错误信息写作：可恢复性优先
§Error Handling 原文："Provide helpful, specific error messages with suggested next steps"、"Don't expose internal implementation details"、"Report tool errors within result objects (not protocol-level errors)"。
**模板**：`Error: <发生了什么>. <为什么（可从输入推断的就写）>. <怎么恢复——给出具体参数或工具名>`。官方句式：`Error: ${error.message}. Try using filter='active_only' to reduce results.`。v2 的等价实现是"状态码 → 恢复动作"映射：
```typescript
function httpErrorMessage(status: number): string {
  switch (status) {
    case 401: return "The Example API rejected the API key. Check that EXAMPLE_API_KEY is valid.";
    case 403: return "Permission denied: this API key cannot access that resource.";
    case 404: return "Not found. Check the ID; example_search_users returns valid user IDs.";
    case 429: return "Rate limit exceeded. Wait a minute before making more requests.";
    default:  return `The Example API returned HTTP ${status}.`;
  }
}
```

| 反例 | 问题 | 正例 |
|---|---|---|
| `Error: 404` | 无恢复动作 | `Error: No user with ID 'U999'. Call example_search_users with query='<name>' to find valid IDs.` |
| 直接 `throw new Error(JSON.stringify(response))` | 泄漏内部结构与可能敏感的 header | 只抛"状态码 + 恢复动作" |
| `Something went wrong.` | 模型只能盲重试，浪费轮次 | 指明具体参数约束与替代工具 |

**双错误通道必须分清**：**Tool error** = `isError: true` 的 tool result，**模型能看到**，文本要给恢复动作（handler `throw` 的 error message 会自动成为该文本）；**Protocol error** = JSON-RPC error response，**模型看不到**（客户端应用处理），只用于 Resource/Prompt 这类没有 `isError` 通道的场景。

## D. 实现骨架（最小但完整，逐段标注"为什么需要"）

### D.1 TypeScript（SDK v2：`@modelcontextprotocol/server` + zod 4）
```typescript
#!/usr/bin/env node
// ↑ 配合 package.json 的 bin，宿主可用 `npx -y {service}-mcp-server` 直接拉起
import { createMcpExpressApp } from "@modelcontextprotocol/express";   // HTTP: express.json() + Host/Origin 校验
import { toNodeHandler } from "@modelcontextprotocol/node";             // HTTP: web 标准 handler → Node/Express
import { createMcpHandler, McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";       // stdio: 读 stdin / 写 stdout
import * as z from "zod/v4";                                           // v2 要求 zod ^4.2.0；zod3 不兼容

const API_BASE_URL = "https://api.example.com/v1";
const API_KEY = process.env.EXAMPLE_API_KEY;       // 密钥只从环境变量来，绝不写进代码
const CHARACTER_LIMIT = 25_000;                    // 响应上限，见 C.1
if (!API_KEY) {                                    // fail fast：启动即校验，而不是首次调用才 401
  console.error("EXAMPLE_API_KEY environment variable is required");
  process.exit(1);
}

// 上游客户端放 module scope：所有 server 实例共享，避免每请求重建连接池
async function apiRequest<T>(path: string, params: Record<string, string | number>, signal: AbortSignal): Promise<T> {
  const url = new URL(`${API_BASE_URL}/${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, String(v));
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${API_KEY}`, Accept: "application/json" },
    signal: AbortSignal.any([signal, AbortSignal.timeout(30_000)])   // 客户端取消 or 30s 超时
  });
  if (!response.ok) throw new ApiError(response.status);            // 保留状态码，供上层区分 404/401/429
  return (await response.json()) as T;
}

const ResponseFormat = { MARKDOWN: "markdown", JSON: "json" } as const;
const UserSchema = z.object({ id: z.string(), name: z.string(), email: z.string(), team: z.string().optional(), active: z.boolean() });
const UserPageSchema = z.object({ users: z.array(UserSchema), total: z.number() });

// factory：stdio 每连接调一次；createMcpHandler 每 HTTP 请求调一次（无共享状态）
function createServer(): McpServer {
  const server = new McpServer({ name: "example-mcp-server", version: "1.0.0" });
  //                                              ↑ 命名 {service}-mcp-server，版本不进名字
  server.registerTool(
    "example_search_users",                       // snake_case + 服务前缀 + 动词开头
    {
      title: "Search Users",                      // 客户端展示用
      description: `Search Example users by name or email.

Returns one page of matches. When more matches exist, the result gives next_offset; call again with that offset.

Examples:
  - "Find people on the marketing team" -> query="marketing"
Use example_get_user instead when you already have a user ID.`,   // 五段式描述，见 B.3
      inputSchema: z.strictObject({               // strict：拒绝未知参数（幻觉参数不再被静默忽略）
        query: z.string().min(2).max(200).describe("Text to match against user names and emails"),
        limit: z.number().int().min(1).max(100).default(20).describe("Maximum number of users to return"),
        offset: z.number().int().min(0).default(0).describe("Number of matches to skip, for pagination"),
        response_format: z.enum(ResponseFormat).default(ResponseFormat.MARKDOWN)
          .describe("'markdown' for readable text, 'json' for structured data")
      }),
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
      //           只读 / 不破坏 / 幂等 / 访问外部系统 —— 客户端据此自动放行或二次确认
    },
    async ({ query, limit, offset, response_format }, ctx) => {
      const data = UserPageSchema.parse(                           // 校验上游 + 丢弃 schema 外字段
        await apiRequest<unknown>("users/search", { q: query, limit, offset }, ctx.mcpReq.signal));
      const render = (users: typeof data.users) => {
        const nextOffset = offset + users.length;
        const hasMore = data.total > nextOffset;
        const page = { total: data.total, count: users.length, offset, users,
                       has_more: hasMore, ...(hasMore ? { next_offset: nextOffset } : {}) };
        if (response_format === ResponseFormat.JSON) return { page, text: JSON.stringify(page, null, 2) };
        const lines = [`# Users matching '${query}'`, `Showing ${users.length} of ${data.total}.`, ""];
        lines.push(users.map(u => `## ${u.name} (${u.id})\n- Email: ${u.email}`).join("\n\n"));
        if (hasMore) lines.push("", `More results: call again with offset=${nextOffset}.`);  // 可执行的下一步
        return { page, text: lines.join("\n") };
      };
      let users = data.users, result = render(users);
      while (users.length > 1 && result.text.length > CHARACTER_LIMIT) {                    // 减项不截字
        users = users.slice(0, Math.ceil(users.length / 2));
        result = render(users);
      }
      if (response_format === ResponseFormat.JSON)
        return { content: [{ type: "text", text: result.text }], structuredContent: result.page };
      //         ↑ structuredContent 必须伴随同数据的 JSON 文本（spec SHOULD）
      if (users.length === 0)
        return { content: [{ type: "text", text: `No users match '${query}'. Try a shorter or different query.` }] };
      return { content: [{ type: "text", text: result.text }] };
    }
  );
  server.registerTool("example_get_user", {
    title: "Get User",
    description: "Get one Example user by ID. Use example_search_users to find IDs.",
    inputSchema: z.strictObject({ user_id: z.string().min(1).describe("User ID, e.g. 'U123456789'") }),
    outputSchema: UserSchema,                     // 仅因该工具永远返回 JSON 才声明
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  }, async ({ user_id }, ctx) => {
    const user = UserSchema.parse(await apiRequest<unknown>(`users/${encodeURIComponent(user_id)}`, {}, ctx.mcpReq.signal));
    return { content: [{ type: "text", text: JSON.stringify(user, null, 2) }], structuredContent: user };
  });
  return server;
}

if (process.env.TRANSPORT === "http") {
  const handler = createMcpHandler(createServer);                     // 每请求新建实例 → 无状态可扩容
  const app = createMcpExpressApp();                                  // 默认校验 Host/Origin，防 DNS rebinding
  const nodeHandler = toNodeHandler(handler);
  app.all("/mcp", (req, res) => void nodeHandler(req, res, req.body));
  app.listen(Number(process.env.PORT ?? 3000), "127.0.0.1", () => console.error("listening on 127.0.0.1/mcp"));
  //                                           ↑ 本地服务绑 127.0.0.1；绑 0.0.0.0 须显式 allowedHosts
} else {
  serveStdio(createServer);
  console.error("running on stdio");              // 日志只能进 stderr，stdout 是协议通道
}
```
**v1 → v2 关键差异**（仅为读懂旧代码，新项目别用 v1）：`@modelcontextprotocol/sdk/server/mcp.js` → `@modelcontextprotocol/server`；`inputSchema: { q: z.string() }`（raw shape）→ `z.object({...})`；`server.tool()/resource()/prompt()` → `registerTool/registerResource/registerPrompt`；`new StdioServerTransport()` → `serveStdio(createServer)`；`extra.signal` → `ctx.mcpReq.signal`；Node 18+ → Node 20+；zod 3 → zod 4。v1 指南明确禁止：`server.tool()`、`server.setRequestHandler(ListToolsRequestSchema, ...)`、手工注册 handler。

### D.2 Python（FastMCP + pydantic v2）
```python
#!/usr/bin/env python3
"""MCP Server for Example Service (server name: example_mcp)."""
import json
from enum import Enum
from typing import Any, Dict, List
import httpx
from pydantic import BaseModel, ConfigDict, Field
from mcp.server.fastmcp import Context, FastMCP   # Context 注入 = 进度/日志/elicitation

API_BASE_URL = "https://api.example.com/v1"
CHARACTER_LIMIT = 25_000
mcp = FastMCP("example_mcp")                      # 命名规范：{service}_mcp，不带版本号

class ResponseFormat(str, Enum):
    MARKDOWN = "markdown"
    JSON = "json"

class UserSearchInput(BaseModel):
    """输入模型：所有约束都在这里，handler 内不再手写校验。"""
    model_config = ConfigDict(str_strip_whitespace=True, validate_assignment=True, extra="forbid")
    query: str = Field(..., description="Search string to match against names/emails", min_length=2, max_length=200)
    limit: int = Field(default=20, description="Maximum results to return", ge=1, le=100)
    offset: int = Field(default=0, description="Number of results to skip for pagination", ge=0)
    response_format: ResponseFormat = Field(default=ResponseFormat.MARKDOWN,
                                            description="'markdown' for humans, 'json' for programs")

async def _make_api_request(endpoint: str, params: Dict[str, Any]) -> Dict[str, Any]:
    """唯一的上游出口：鉴权、超时、错误集中在一处。"""
    async with httpx.AsyncClient(timeout=30.0) as client:
        r = await client.get(f"{API_BASE_URL}/{endpoint}", params=params)
        r.raise_for_status()
        return r.json()

def _handle_api_error(e: Exception) -> str:
    """统一把异常翻译成'可恢复'的提示，绝不外抛堆栈。"""
    if isinstance(e, httpx.HTTPStatusError):
        code = e.response.status_code
        return {401: "Error: API key rejected. Check EXAMPLE_API_KEY.",
                403: "Error: Permission denied for this resource.",
                404: "Error: Resource not found. Check the ID.",
                429: "Error: Rate limit exceeded. Wait before retrying."}.get(
                    code, f"Error: API request failed with status {code}.")
    if isinstance(e, httpx.TimeoutException):
        return "Error: Request timed out. Narrow the query and retry."
    return f"Error: Unexpected error ({type(e).__name__})."

@mcp.tool(
    name="example_search_users",                  # snake_case + 服务前缀 + 动词
    annotations={"title": "Search Example Users", "readOnlyHint": True, "destructiveHint": False,
                 "idempotentHint": True, "openWorldHint": True},
)
async def example_search_users(params: UserSearchInput, ctx: Context) -> str:
    '''Search for users by name or email.

    Returns one page of matches with pagination metadata (total, count, offset,
    has_more, next_offset). Use example_get_user when you already have an ID.

    Args:
        params (UserSearchInput): validated input, see model docstring.
    Returns:
        str: markdown by default, or a JSON object when response_format="json".
    '''
    try:
        await ctx.report_progress(0.1, "querying upstream")     # 长任务给客户端进度
        data = await _make_api_request("users/search",
                                       {"q": params.query, "limit": params.limit, "offset": params.offset})
        users: List[Dict[str, Any]] = data.get("users", [])[: params.limit]   # 总是尊重 limit
        total = int(data.get("total", 0))
        if not users:
            return f"No users match '{params.query}'. Try a shorter or different query."
        next_offset, has_more = params.offset + len(users), total > params.offset + len(users)
        if params.response_format is ResponseFormat.JSON:
            return json.dumps({"total": total, "count": len(users), "offset": params.offset, "users": users,
                               "has_more": has_more, **({"next_offset": next_offset} if has_more else {})},
                              indent=2, ensure_ascii=False)
        lines = [f"# Users matching '{params.query}'", f"Showing {len(users)} of {total}.", ""]
        for u in users:
            lines += [f"## {u['name']} ({u['id']})", f"- Email: {u['email']}"]
            if u.get("team"):
                lines.append(f"- Team: {u['team']}")
            lines.append("")
        if has_more:                                            # 文本里给出可执行的下一步
            lines.append(f"More results: call again with offset={next_offset}.")
        return "\n".join(lines)
    except Exception as e:                                      # 工具错误 = 可读文本，而非协议错误
        return _handle_api_error(e)

@mcp.resource("example://users/{user_id}")                      # 只读、URI 可寻址 → Resource（非 Tool）
async def get_user_resource(user_id: str) -> str:
    return json.dumps(await _make_api_request(f"users/{user_id}", {}))

if __name__ == "__main__":
    # mcp.run()                                       # 默认 stdio（本地）
    mcp.run(transport="streamable_http", port=8000)    # 远程 / 多客户端
```
**Python 关键点**：`@mcp.tool` 的 docstring 自动成为 `description`（与 TS 相反——TS 的 JSDoc **不会**被提取，必须显式写 `description`），所以 Python docstring 必须含"何时用/返回什么/错误情况"三段，而非仅标签；`Context` 注入提供 `report_progress` / `log_info` / `elicit` / `read_resource`；长连接资源（DB、HTTP 池）用 `lifespan=app_lifespan` 管理，别每次调用重建。

## E. 工程化清单

### E.1 配置与环境变量
- [ ] 密钥全走环境变量，代码零硬编码；**不要**把整个 options 对象打进日志（可能含敏感值，microsoft `AGENTS.md` 明文要求）。
- [ ] 启动即校验必需变量，缺失时 stderr 打印 + `exit(1)`（fail fast），不是首次调用才 401；配置项有默认值且有文档（`API_BASE_URL`、`PORT`、`TRANSPORT`）。
- [ ] 客户端拉起子进程时只传安全默认环境（TS `StdioClientTransport` 仅给 `PATH`/`HOME` 等），自检脚本必须显式传 `env`。

### E.2 依赖与打包分发
| 通道 | 形态 | 要点 |
|---|---|---|
| `npx` | `bin` 指向 `dist/index.js`，首行 `#!/usr/bin/env node` | 宿主命令 `npx -y {service}-mcp-server` |
| `uvx` / `pip` | Python 打包为可执行入口 | `FastMCP.run()` 直接可跑 |
| `docker` | `docker run -i --rm --env-file .env <image>` | 必须 `-i` 保持 stdin 打开，否则 stdio 立刻 EOF |
| MCPB bundle | `mcpb/manifest.json`（`manifest_version`、`server.entry_point`、`mcp_config.command/args/platform_overrides`、`tools_generated`） | 桌面端一键安装 |
| Registry | `server.json`（`$schema: .../server.schema.json`、`packages[{registryType, identifier, version, transport.type, packageArguments}]`） | 同一服务器可同时发 npm / pypi / nuget，transport 一般 `stdio` |

- [ ] 单 transport 的服务器不要拖入 express 等 HTTP 依赖（v2："A stdio-only server can drop `express` ..."）；`engines` 写清运行时下限（v2 要求 Node ≥ 20）。

### E.3 版本
- [ ] 服务器**名字**不带版本号（`slack-mcp-server`，不是 `slack-mcp-server-v2`）；版本放 `package.json` / `McpServer({version})` / `server.json`。
- [ ] Tool 是公开契约：重命名/删参数属 breaking change，需升版本并记 CHANGELOG（生产实现有 `changelog-entries/*.yaml` 机制）。
- [ ] `zod` 必须 `^4.2.0`：4.0–4.1 会类型检查失败，4.1.13 之前还会**丢掉 `.describe()` 文本**（等于模型失去字段文档）。

### E.4 日志
- [ ] **stdio 服务器禁止写 stdout**（§stdio: "stdio servers should NOT log to stdout (use stderr for logging)"；v2："one `console.log` corrupts the JSON-RPC stream"）。TS 用 `console.error`；Python 用 `logging.StreamHandler(sys.stderr)`。
- [ ] 不记录密钥、token、完整请求体；HTTP 侧用请求级 trace id 关联。

### E.5 测试三层
1. **Inspector 手工探索**：`npx @modelcontextprotocol/inspector node dist/index.js`（Python 同理）——看 `tools/list` 的 JSON Schema 与描述是否自解释。
2. **Smoke / 自检脚本（可进 CI）**：以真实 client 身份启动服务器、调只读工具、**必须验证一次非法输入被拒**，任一失败即非零退出。
```typescript
// scripts/smoke.ts —— npm run build && npm run smoke
import { strict as assert } from "node:assert";
import { Client } from "@modelcontextprotocol/client";
import { getDefaultEnvironment, StdioClientTransport } from "@modelcontextprotocol/client/stdio";
const client = new Client({ name: "smoke-test", version: "1.0.0" });
await client.connect(new StdioClientTransport({
  command: "node", args: ["dist/index.js"],
  env: { ...getDefaultEnvironment(), EXAMPLE_API_KEY: process.env.EXAMPLE_API_KEY ?? "" }  // 子进程只拿安全默认环境
}));
const { tools } = await client.listTools();
assert.deepEqual(tools.map(t => t.name).sort(), ["example_get_user", "example_search_users"]);   // 契约不漂移
const search = await client.callTool({ name: "example_search_users",
  arguments: { query: "john", limit: 5, response_format: "json" } });
assert.ok(!search.isError, `search failed: ${JSON.stringify(search.content)}`);
const invalid = await client.callTool({ name: "example_search_users", arguments: { query: "j" } });
assert.equal(invalid.isError, true, "a one-character query must be rejected");   // 校验真的生效
await client.close();
```
3. **Unit test**：把 `render()` / `formatUser()` / `httpErrorMessage()` 这类纯函数抽出来测，不要只靠端到端。

### E.6 CI
- [ ] TS：`npm run build` 零错误后再谈完成；Python：`python -m py_compile`。build + smoke + lint/format + `tsc --noEmit` 全绿才算 PR 通过。
- [ ] 维护 v1 项目：`npx @modelcontextprotocol/codemod@latest v1-to-v2 .` → `grep -rn '@mcp-codemod-error' .` 找未自动改写点 → `npx tsc --noEmit`。
- [ ] 评测脚本（10 题）作为发布前的能力回归，报告归档为 artifact。

### E.7 安全清单
| 风险 | 规则 | 出处 |
|---|---|---|
| 路径穿越 | 文件路径参数一律 `realpath` 归一后校验根目录白名单；拒绝 `..` | `mcp_best_practices.md` §Input Validation；v2 §Resources |
| 命令注入 | 禁止把参数拼进 shell 字符串；用参数数组 / 白名单子命令 | 同上 "Prevent command injection in system calls" |
| 参数尺寸/范围 | `limit` 上限、字符串 `max_length`、数组 `max_items` | 同上 "Check parameter sizes and ranges" |
| DNS rebinding | 本地 HTTP 绑 `127.0.0.1`；校验 `Origin`/`Host`；`createMcpExpressApp({host:"0.0.0.0", allowedHosts:[...]})` | §DNS Rebinding Protection；v2 §Serving |
| 鉴权 | OAuth 2.1，只接受"明确签发给本服务器"的 token（`expectedResource` 比对 audience；无 `expiresAt` 的 token 直接拒） | §Authentication；v2 §Authentication |
| 错误信息 | 不暴露内部错误；服务端记日志、对客户端给安全措辞 | §Error Handling |
| 注解滥用 | `readOnlyHint` 等只是 **hints**，"Clients should not make security-critical decisions based solely on annotations" | §Tool Annotations |
| Schema 校验 | 所有输入过 Pydantic/Zod，绝不手写校验 | §Input Validation |

## F. 评测标准：可直接用于审查任意 MCP 服务器的评分表

**结果门（Gate，先过再谈分）**：用 `scripts/evaluation.py` 跑 10 道自建题，`Accuracy = correct / total`。`evaluation.py` 证明"分数"就是 `int(response_value == expected)` 的字符串严格相等（L178），故题目答案必须能被直接字符串比较（格式要求写进问题里）。

| # | 维度 | 权重 | 通过阈值 | 检查方法（可直接执行） |
|---|---|---|---|---|
| 1 | 命名与作用域一致性 | 8 | ≥6 | `tools/list` 全量导出：`snake_case`、服务前缀、动词开头；服务器名符合 `{service}_mcp` / `{service}-mcp-server` 且无版本号 |
| 2 | Description 可发现性 | 20 | ≥14 | 每个 tool 的 `description` 是否含"做什么/返回什么/何时改用兄弟工具/示例"；抽查 3 个工具，只看描述判断该调哪个（歧义即扣分） |
| 3 | 输入契约质量 | 12 | ≥9 | 每字段有 `description`；约束在 schema（min/max/enum/pattern）而非 prose；必填最少；未知参数被拒（`strictObject`/`extra=forbid`） |
| 4 | 输出格式与结构化 | 10 | ≥7 | 有 `response_format`（或等价）enum + 默认；JSON 分支字段完整、Markdown 分支人类可读；`outputSchema` 只出现在恒 JSON 工具上且 `structuredContent` 必有对应 JSON 文本 |
| 5 | Token 经济性 | 12 | ≥8 | 造一条 `limit=100` 调用，测最终文本字符数：须 ≤ `CHARACTER_LIMIT`（25000）且**条目数下降**（非文本截断）；无 base64、无全量日志直出 |
| 6 | 分页与规模处理 | 8 | ≥6 | 列表工具均有 `limit`(1..100, 默认 20±)/`offset`，返回 `total`+`count`+`has_more`+(`next_offset` when has_more)；翻页不重不漏 |
| 7 | 错误可恢复性 | 10 | ≥7 | 三类故意失败：非法 ID、超长/空查询、上游超时/429。文本须含"发生了什么 + 怎么恢复 + 具体参数建议"，且无堆栈/内部字段名 |
| 8 | 传输与会话正确性 | 5 | ≥4 | HTTP：factory 每请求新实例（并发两请求无 `-32603`）、无跨请求状态；stdio：无 stdout 写入（`grep -n "console.log\|print(" src`） |
| 9 | 安全 | 10 | ≥8 | 见 E.7 逐项；任一"一票否决项"命中即该维度 0 分 |
| 10 | 工程化与可测 | 5 | ≥3 | build 零错误、smoke 脚本存在且验证"非法输入被拒"、依赖版本正确（v2/zod4 或明确 v1）、`bin`/`engines`/README 齐备 |

**打分方式**：每维度按检查项 `✓/✗` 计比例，`得分 = 权重 × 通过项/总项`；总分 `Σ得分`。
**评级**：**≥85 优秀**（可发布，工具面自解释、零上下文模型一次选对工具）；**70–84 可用**（能跑通评测，需收描述与错误文本）；**55–69 需返工**（频繁选错或 token 超预算，通常输在维度 2/5/7）；**<55 不合格**（重做工具划分）。
**一票否决（任一项命中 → 不可发布）**：① 明文密钥进代码或日志；② stdio 服务器写 stdout；③ 路径/命令参数未做穿越与注入防护；④ 列表工具无 `limit` 或 `limit` 无上限；⑤ 无 `CHARACTER_LIMIT` 类裁剪、存在"一次调用返回全量"路径；⑥ 暴露内部堆栈或上游原始错误体；⑦ 本地 HTTP 绑 `0.0.0.0` 且不校验 `Host`/`Origin`；⑧ 用 `readOnlyHint` 承担安全职责。
**评测题设计约束（决定这道门是否有效）**——来自 `evaluation.md`：必须 **READ-ONLY / INDEPENDENT / NON-DESTRUCTIVE / IDEMPOTENT**；每题需多次（可达数十次）工具调用、可能翻多页；**不能**被关键词直查解出（用同义改写、需推理）；答案 **单一、稳定、可字符串比较**（禁止"当前有多少 open issue"这类会变的值）；答案形态多样（ID/名称/时间/URL/数值/布尔/多选）但**不能**是列表或复杂对象；出题时**不应读服务器实现源码**（只用工具面与只读数据探索）；出题后**自己动手解一遍**，改正错误答案、删掉涉及写操作的题。
> 落地顺序：Gate（准确率）→ 维度 2/3（低成本高收益）→ 维度 5/6（token 与规模）→ 维度 9（安全，一票否决）→ 其余。

## G. 10 条最常见的错误（标注出处文件）

| # | 错误 | 后果 | 出处 |
|---|---|---|---|
| 1 | stdio 服务器往 stdout 打日志 | JSON-RPC 流被污染，客户端直接断连 | `mcp_best_practices.md` §stdio Note；`node_mcp_server_v2.md` §Serving/stdio |
| 2 | 工具名无服务前缀（`send_message`） | 与其它 MCP 服务器撞名，模型无法区分 | §Tool Naming（"Anticipate that your MCP server may be used alongside other MCP servers"） |
| 3 | description 宽泛或与实现不符 | 模型选错工具/带幻觉参数；信任被破坏 | §Tool Design（"narrowly and unambiguously"、"precisely match actual functionality"）；`node_mcp_server_v2.md` §Names and Descriptions |
| 4 | 列表工具无分页、无 `limit` 上限 | 一次调用灌满上下文，后续全部失效 | §Pagination；`evaluation.md` Step 4（"SOME TOOLS may return LOTS OF DATA ... run out of CONTEXT"） |
| 5 | 响应不设上限，或"截断字符串"而非"减少条目" | JSON 不可解析、`next_offset` 失真、模型基于残片自信答错 | `node_mcp_server_v2.md` §Character Limit（"returning fewer items, never by cutting text"） |
| 6 | 错误文本无恢复动作，或直接外抛异常/堆栈 | 模型只能盲重试；泄漏内部结构 | §Error Handling（"Don't expose internal errors"、"suggested next steps"） |
| 7 | 新服务器选 SSE 传输 | 采用已弃用通道，无未来兼容性保障 | §Transport（"Avoid SSE (deprecated in favor of streamable HTTP)"） |
| 8 | HTTP 服务器在 module scope 复用同一个 `McpServer` 实例 | 并发请求报 `-32603 Internal server error`，原因只进 handler 的 `onerror` | `node_mcp_server_v2.md` §The Server Factory |
| 9 | 本地 HTTP 绑 `0.0.0.0` 且不校验 `Host`/`Origin` | DNS rebinding 攻击面 | §DNS Rebinding Protection；`node_mcp_server_v2.md` §Serving/Streamable HTTP |
| 10 | 把 `readOnlyHint` / `destructiveHint` 当安全机制 | 注解只是 hints，客户端不应据此做安全决策 | §Tool Annotations（"Annotations are hints, not security guarantees"） |

**附加高频坑（同样出自原文）**：对"支持 Markdown/JSON 双格式"的工具声明 `outputSchema` → 成功结果必然缺 `structuredContent`，被 SDK 替换成 output validation error（v2 §Output）；TS 里靠 JSDoc 写描述（不会被提取）、用 v1 的 raw-shape schema / `server.tool()` / `zod/v3`（v2 明确禁用）；同一服务器内 `total_count`/`total`、`next_offset`/`next_cursor` 混用；工具面无限膨胀、没有命名空间收敛（`ToolCountMeasurement.cs` + 128-tool 上限即为实证）。
