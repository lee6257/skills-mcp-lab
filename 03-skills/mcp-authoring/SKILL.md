---
name: mcp-authoring
description: "创建、评审、审核 MCP 服务器（MCP server）及其工具契约时使用。当用户说「写个 MCP 服务器 / 把我们内部 API 包成 MCP 工具 / 工具太多模型老选错 / description 怎么写给模型看 / 一次调用返回太多把上下文撑爆了 / 该做 Tool 还是 Resource」时使用；也用于对已有 MCP 服务器做上线前审查、按评分表打分与发布准备。覆盖：Tool、Resource、Prompt 三选一判定，stdio 与 Streamable HTTP 传输选择，工具命名与五段式 description，JSON Schema 输入契约，协议分页（cursor/nextCursor）与应用层分页字段，响应尺寸上限，outputSchema 与 structuredContent，错误可恢复性，TypeScript 与 Python 实现骨架，安全清单，10 维评分表与结果门，npx、uvx、Docker、server.json、mcpb 分发。不用于编写 agent skill 本身，那用 skill-authoring；不用于决定该做 skill 还是该做 MCP，那用 skill-mcp-architect。"
---

# MCP 服务器创作指南

## 何时使用

- 从零写 MCP 服务器，或把内部 REST / SDK 包装成 MCP 工具面
- 已有服务器出现「模型选错工具」「一次调用灌满上下文」「错误文本没法恢复」的具体症状
- 要给工具改名字、改参数、加新 Tool（都是公开契约变更，必须先判定破坏性）
- 发布前做审查、按评分表打分、跑 10 题结果门，或准备 npx / uvx / Docker / `server.json` / `mcpb` 分发元数据
- 决定传输方式、单服务器还是多服务器、工具面如何收敛

## 何时不要使用

| 场景 | 改用 |
|---|---|
| 编写 agent skill（`SKILL.md` 技能包）本身 | skill-authoring |
| 先判断一个需求该做 skill 还是该做 MCP | skill-mcp-architect |
| 只是调用别人写好的 MCP 服务器 | 不改服务器，直接配置客户端 |
| 一次性脚本、CI 任务、内部 CLI、纯提示词调优 | 不进 MCP 服务器，不在本技能范围 |

## 第一性原理与四条硬约束

唯一判据：**在没有任何额外上下文、只能访问该 MCP 服务器的前提下，一个 LLM 能否答对真实且困难的问题**。不提升「零上下文任务成功率 / token 效率」的设计一律算坏设计。

| # | 硬约束 | 违反后的可观测后果 |
|---|---|---|
| 1 | stdio 服务器的 stdout 是协议通道，禁止写入任何日志 | 一条 `console.log` 即污染 JSON-RPC 流，客户端断连 |
| 2 | `description` 是模型唯一决策依据，必须 narrow and unambiguous，且与实际功能逐字相符 | 模型选错工具或带幻觉参数 |
| 3 | 列表类 Tool 必须有 `limit`（1–100，默认 20）与分页元数据 | 一次调用打爆上下文，后续轮次全部失效 |
| 4 | 单次响应必须有尺寸上限 + **显式截断信号** + 续读参数（条目级 `truncated`/`next_offset` 或字符级 `start_index`，见 `references/tool-contract.md` §6） | 一次调用打爆上下文；截断却无信号，模型基于残缺数据自信答错 |

> 注：第 3 条的 1–100 / 默认 20，与第 4 条的 25000 字符、「减条目」思路，都是**工程建议**（mcp-builder 参考文档 + awslabs 生产实践），**不是规范或官方 SDK 行为**；同样的目标也可以用字符级切片 + `start_index` 达成。规范对分页只规定 `params.cursor` / `result.nextCursor`，没有 `has_more`/`total`/`next_offset`（`02-analysis/notes/04-mcp-ecosystem.md` A.5 节）。

## 第一步：选形态（Tool vs Resource vs Prompt）

```
一个能力要不要进服务器？以什么形态进？
├─ 有副作用（写 / 删 / 发消息）？ ────────────────────► Tool
├─ 需模型自主决定「该不该调、传什么参数」？ ──────────► Tool
├─ 参数空间复杂（多字段 / 互斥 / 需校验与业务逻辑）？ ─► Tool
├─ 只是把静态或半静态、URI 可寻址的上下文附进会话？ ──► Resource
├─ 由人按名字一键触发、本质是提示词模板？ ────────────► Prompt
└─ 以上都不是（人类看的文档、构建脚本、CI 配置） ────► 不进服务器
```

| 维度 | Tool | Resource | Prompt |
|---|---|---|---|
| 触发者 | 模型（tool 调用循环内） | 客户端应用（用户点选 / 自动附加） | 用户（斜杠命令式） |
| 副作用 | 允许（用 annotations 标注） | 必须只读 | 无副作用 |
| 错误通道 | 业务错误走 `isError: true` 的 tool result，**模型可见**（schema 结构错不在此列，那是 `-32602`） | 只能抛 protocol error | 只能抛 protocol error |
| 常见误用 | 20 个 REST 端点一比一包成 20 个 Tool | 把需要计算 / 过滤的东西做成 Resource | 把工作流写死成 Prompt |

三条推论：① Resource 不参与模型决策循环，**禁止**用它表达「模型应主动去查的东西」；② Resource URI 变量一旦是文件路径，先 `realpath` 再校验根目录白名单；③ Resource / Prompt 没有 `isError` 通道，错误不能当可读文本返回。
传输五问（命中任一即 Streamable HTTP）：需给别人用 / 需多客户端 / 需 server→client 通知 / 需水平扩容 / 鉴权必须在传输层完成。**新服务器永不选 SSE**。判定表、单/多服务器拆分轴、Resource URI 防护见 `references/design.md`。

## 第二步：工具契约设计

**命名**（三层，别混）：① **规范底线**（原文是 SHOULD 措辞，别写成 MUST）：字符集 `A-Za-z0-9_-.`、1–128 字符、同一 server 内大小写敏感唯一；规范和官方 SDK **都不强制** snake_case 或服务前缀（Python SDK 对违规名只 warning）。② **同 server 一致性**（推荐）：整台服务器统一一种风格，默认 `snake_case` + 动词开头 + `{service}_{action}_{resource}`。③ **服务前缀**只解决可读性；跨 server 撞名由**客户端**加前缀消歧，不是你能保证的（`02-analysis/notes/04-mcp-ecosystem.md` A / F 节）。已发布工具名是公开契约，禁止直接改名（改就新增工具 + 升 major）。`kebab-case` 只用于服务器名与包名。

| 反例 | 问题 | 正例 |
|---|---|---|
| `send_message` | 通用名，模型无法判断作用域（聚合期靠客户端前缀消歧） | `slack_send_message` |
| `searchUsers` / `SearchUsers` | 与同 server 的 snake_case 混用，一致性与跨语言工具链成本（规范层面合法） | `example_search_users` |
| `get_user_info_by_user_id_and_include_teams` | 参数编码进名字，参数演化即破坏兼容 | `example_get_user` + `include` 参数 |

**description 五段式**（缺任一段即不合格）。来源两边不对称：Python 侧 docstring **会**成为 description（`description or fn.__doc__ or ""`），TS 侧 JSDoc **不会**被提取，必须显式写 `config.description`（`02-analysis/notes/04-mcp-ecosystem.md` F 节 F8）。

```text
Search Example users by name or email.                        ① 动词 + 对象 + 范围边界
Returns one page of matches; when more exist it gives next_offset.   ② 返回什么 + 分页语义
Use example_get_user instead when you already have a user ID.  ③ 何时改用兄弟工具
Examples:  - "Find people on the marketing team" -> query="marketing"   ④ example request
On empty results, retry with a shorter query.                  ⑤ 失败如何恢复
```

**schema 六条**：必填最少化（其余给 default）；约束进 schema（`min/max/pattern/enum/int`）不进 prose；每字段必须写 `.describe()` 并给示例值；枚举用 `enum`；拒绝未知字段（TS `z.strictObject`、Python `extra="forbid"`）；参数名面向语义而非上游（`subscription` 而非 `subscriptionId`）。

**分页有两层，别混成一张表**（`02-analysis/notes/04-mcp-ecosystem.md` A.5 节）：

| 层 | 字段 | 性质 |
|---|---|---|
| **协议层**（`tools/list` 等） | 请求 `params.cursor`、响应 `result.nextCursor`（缺省 = 没有更多）；同页必填 `ttlMs` + `cacheScope` | 规范字段。cursor **不透明**、空串合法（MUST NOT 当结束）、非法 → `-32602`。规范**没有** `has_more`/`total`/`next_offset` |
| **工具返回值层**（你的应用字段） | `limit` 1–100 默认 20、`offset` ≥0 默认 0、`total`、`count`、`has_more`、`next_offset` | **应用层扩展，非协议字段**。可自选，但同 server 内必须一致（禁止 `total` 与 `total_count` 混用） |

```json
{ "total": 150, "count": 20, "offset": 0, "items": ["..."], "has_more": true, "next_offset": 20 }
```

`has_more: false` 时省略 `next_offset`（不给 `null`）；Markdown 分支末尾追加可执行下一步 `More results: call again with offset=20.`。**别**把 `has_more`/`total`/`next_offset` 写进协议 `*Result` schema（那些位置只有 `nextCursor`），也**别**写 `next_cursor`；高层 SDK 会自动填 `ttlMs`/`cacheScope`，自己手写 lowlevel `tools/list` 必须显式给。

**双通道**：`response_format` 必须是 enum 且默认 `markdown`；`markdown` 面向阅读（时间戳人类可读、显示名带 ID、省略冗余元数据），`json` 面向程序（字段完整、跨工具类型一致）。`outputSchema` 只声明在**永远返回 JSON** 的工具上（根不必是 object，数组/标量合法）；`CallToolResult.content` 与 `resultType` 是**必填**，有 `structuredContent` 时 SHOULD 再放一份 JSON 文本——TS v2 / Python 2.x 都会自动镜像，手写只在要自定义文本呈现时才必要。

**响应尺寸上限（工程建议，非规范）**：两种做法都被生产采用——① 条目级裁剪 + 显式 `truncated: true` + 续读参数（`next_offset`）；② 字符级切片 + `start_index` 续读（awslabs 的 64 个 server 就这么做）。二选一写进 description，**禁止静默截断且无续读参数**。完整规则与正反例见 `references/tool-contract.md`。

## 第三步：实现（最小骨架）

TypeScript（SDK v2：`@modelcontextprotocol/server` + `zod/v4`；HTTP 入口见 `assets/templates/typescript-server.md`）：

```typescript
import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import * as z from "zod/v4";

const CHARACTER_LIMIT = 25_000;                                           // 工程建议，非规范（§6 两种做法）
const API_KEY = process.env.EXAMPLE_API_KEY;
if (!API_KEY) { console.error("EXAMPLE_API_KEY environment variable is required"); process.exit(1); }
const SearchInput = z.strictObject({                                     // strictObject：拒绝幻觉参数
  query: z.string().min(2).max(200).describe("Text to match user names and emails"),
  limit: z.number().int().min(1).max(100).default(20).describe("Maximum users to return"),
  response_format: z.enum(["markdown", "json"]).default("markdown").describe("markdown for humans, json for programs")
});

function createServer(): McpServer {
  const server = new McpServer({ name: "example-mcp-server", version: "1.0.0" });
  server.registerTool("example_search_users", {
    title: "Search Users", inputSchema: SearchInput,
    description: "Search Example users by name or email.\nReturns one page; when more exist the result gives next_offset.\nExamples:\n  - \"Find people on the marketing team\" -> query=\"marketing\"\nUse example_get_user instead when you already have a user ID.",
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  }, async ({ query, limit, response_format }, ctx) => {
    try {                                                               // 工具错误 → isError，不 throw
      const url = new URL("users/search", process.env.API_BASE_URL);
      url.searchParams.set("q", query); url.searchParams.set("limit", String(limit));
      const res = await fetch(url, { headers: { Authorization: `Bearer ${API_KEY}` },
        signal: AbortSignal.any([ctx.mcpReq.signal, AbortSignal.timeout(30_000)]) });
      if (!res.ok) return { isError: true, content: [{ type: "text", text: httpErrorMessage(res.status) }] };
      const data = await res.json();
      let users = data.users.slice(0, limit), page = toPage(users, data.total);
      while (users.length > 1 && renderMarkdown(page).length > CHARACTER_LIMIT) {   // 做法①：减条目，并在结果里带 truncated: true
        users = users.slice(0, Math.ceil(users.length / 2)); page = toPage(users, data.total);
      }
      const text = response_format === "json" ? JSON.stringify(page, null, 2) : renderMarkdown(page);
      return { content: [{ type: "text", text }] };
    } catch (e) { return { isError: true, content: [{ type: "text", text: `Error: ${(e as Error).message}. Retry with a shorter query.` }] }; }
  });
  return server;
}
serveStdio(createServer);
```

Python（官方 SDK `mcp` 2.x：`MCPServer` + pydantic v2，docstring 自动成为 description；完整版见 `assets/templates/python-server.md`）：

> **版本敏感，装之前先 `pip show mcp` 确认。** `mcp` 2.x 里 `mcp/server/fastmcp.py` 只是抛 `ModuleNotFoundError` 的墓碑文件（指向 `mcp.server.mcpserver.MCPServer`）。两条互斥路线，别混：
> - 官方 SDK：`pip install "mcp>=2,<3"` → `from mcp.server import MCPServer`（类定义在 `mcp.server.mcpserver`）
> - fastmcp 独立包：`pip install fastmcp` → `from fastmcp import FastMCP`（PyPI `fastmcp`，Apache-2.0，Python ≥3.11；与官方 `MCPServer` 不是同一个东西）

```python
import json
from enum import Enum
from mcp.server import Context, MCPServer        # mcp 2.x；1.x 是 mcp.server.fastmcp.FastMCP（已墓碑化）
from pydantic import BaseModel, ConfigDict, Field

CHARACTER_LIMIT = 25_000                          # 工程建议，非规范
mcp = MCPServer("example_mcp")                    # {service}_mcp，不带版本号

class ResponseFormat(str, Enum):
    MARKDOWN, JSON = "markdown", "json"

class SearchInput(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")
    query: str = Field(..., min_length=2, max_length=200, description="Text to match user names/emails")
    limit: int = Field(default=20, ge=1, le=100, description="Maximum results to return")
    response_format: ResponseFormat = Field(default=ResponseFormat.MARKDOWN, description="markdown for humans, json for programs")

@mcp.tool(name="example_search_users",
          annotations={"title": "Search Users", "readOnlyHint": True, "destructiveHint": False,
                       "idempotentHint": True, "openWorldHint": True})
async def example_search_users(params: SearchInput, ctx: Context) -> str:
    """Search Example users by name or email. Returns one page of matches plus pagination
    metadata (total, count, has_more, next_offset). Use example_get_user when you already have an ID.
    """
    try:
        await ctx.report_progress(0.1, "querying upstream")
        raw = await _get("users/search", {"q": params.query, "limit": params.limit})
        users, total = raw.get("users", [])[: params.limit], int(raw.get("total", 0))
        if not users:
            return f"No users match '{params.query}'. Try a shorter query."
        page = {"total": total, "count": len(users), "users": users, "has_more": total > len(users),
                **({"next_offset": len(users)} if total > len(users) else {})}
        if params.response_format is ResponseFormat.JSON:
            return json.dumps(page, indent=2, ensure_ascii=False)
        return _render_markdown(page)              # 内部按尺寸上限减条目（做法①，见 references/tool-contract.md §6）
    except Exception as e:
        return _recoverable_error(e)               # 只回可恢复文本，绝不外抛堆栈

if __name__ == "__main__":
    mcp.run()                                      # 默认 stdio；远程用 transport="streamable_http"
```

不确定处一律「以官方 SDK 版本为准」并锁下限：Node ≥20、`zod` v4（Standard Schema）。`^4.2.0` 只是 mcp-builder 建议的下限（4.1.13 之前会丢 `.describe()` 文本），官方仓库用 catalog 锁、未在包内写死小版本。别拿 TS SDK 仓库根 `package.json`（`@modelcontextprotocol/sdk`、`private: true`）当发布包名，发布包是 `@modelcontextprotocol/server`；v1 项目仍是 `@modelcontextprotocol/sdk`，用 codemod 迁移。v1 代码里出现的 `server.tool()`、raw-shape schema、`zod/v3`、手写 `setRequestHandler` 一律不迁移进新项目。

## 第四步：错误处理

| 规则 | 反例 | 正例 |
|---|---|---|
| 文本给「发生了什么 + 怎么恢复 + 具体参数」 | `Error: 404` | `Error: No user with ID 'U999'. Call example_search_users with query='<name>' to find valid IDs.` |
| 按状态码映射恢复动作 | `throw new Error(JSON.stringify(res))` | 401→查 `EXAMPLE_API_KEY`；403→权限不足；404→换 ID 来源；429→等待后重试 |
| 不外抛堆栈与上游原始错误体 | `Something went wrong.` | `Error: Request timed out. Narrow the query and retry.` |

三层错误必须分清（`02-analysis/notes/04-mcp-ecosystem.md` F 节 F7）：**JSON Schema 结构错**（类型 / 长度 / 未知参数）由 SDK 在 handler 之前拦下，返回**协议错误 `-32602`**（TS v2 `ProtocolError(InvalidParams)`），模型看不到，你也接不住——别 try/catch 把它转成 `isError`；**业务规则错**（ID 不存在、日期在未来）在 handler 内返回 `isError: true` 的 tool result，模型看得到并自纠，文本必须写恢复动作；**Protocol error** 另外只留给 Resource / Prompt 这类没有 `isError` 通道的场景。

## 第五步：安全

| 风险 | 必须执行 |
|---|---|
| 路径穿越 | 路径参数 `realpath` 归一后校验根目录白名单，拒绝 `..` |
| 命令注入 | 禁止拼 shell 字符串，用参数数组或子命令白名单 |
| 参数尺寸 | `limit` 有上限、字符串有 `max_length`、数组有 `max_items` |
| DNS rebinding | 本地 HTTP 绑 `127.0.0.1` 并校验 `Origin`/`Host`；绑 `0.0.0.0` 必须显式给 `allowedHosts` |
| 鉴权 | OAuth 2.1；只接受明确签发给本服务器的 token（比对 audience）；无过期时间的 token 直接拒 |
| 密钥 | 只从环境变量读，零硬编码；含敏感值的 options 对象禁止进日志 |
| 注解滥用 | `readOnlyHint` 只是 hint，**不是**安全机制。四个 hint 都写的原因：不写时默认值是**反向**的（`destructiveHint` 默认 true、`openWorldHint` 默认 true、`readOnlyHint`/`idempotentHint` 默认 false），对只读工具不利（`02-analysis/notes/04-mcp-ecosystem.md` A.4 节） |

## 第六步：测试与评测

**结果门**：自建 10 道题，`Accuracy = correct / total`，比对方式是 `response_value == expected` 的**严格字符串相等**——答案必须是单一、稳定、可字符串比较的值。未达门限先修工具面，不看分数。

| # | 维度 | 权重 | 阈值 |
|---|---|---:|---:|
| 1 | 命名与作用域一致性 | 8 | ≥6 |
| 2 | Description 可发现性 | 20 | ≥14 |
| 3 | 输入契约质量 | 12 | ≥9 |
| 4 | 输出格式与结构化 | 10 | ≥7 |
| 5 | Token 经济性 | 12 | ≥8 |
| 6 | 分页与规模处理 | 8 | ≥6 |
| 7 | 错误可恢复性 | 10 | ≥7 |
| 8 | 传输与会话正确性 | 5 | ≥4 |
| 9 | 安全 | 10 | ≥8 |
| 10 | 工程化与可测 | 5 | ≥3 |

评级：**≥85 优秀**（可发布）／**70–84 可用**（收描述与错误文本）／**55–69 需返工**（通常输在维度 2/5/7）／**<55 不合格**（重做工具划分）。

**一票否决（任一命中即不可发布）**：明文密钥进代码或日志；stdio 写 stdout；路径/命令未防穿越与注入；列表工具无 `limit` 或无上限；无响应尺寸上限且无续读机制（存在「一次调用返回全量」的路径）；暴露堆栈或上游原始错误体；本地 HTTP 绑 `0.0.0.0` 且不校验 `Host`/`Origin`；用 `readOnlyHint` 承担安全职责。

测试三层：纯函数 unit test → 协议级（真实 client 启动服务器 + 调只读工具 + 验证一次非法输入被拒：**结构错应得 `-32602`，业务错应得 `isError: true`**）→ Inspector 手工探索。逐维检查方法、出题约束、报告字段见 `references/evaluation.md`。

## 第七步：发布与分发

| 通道 | 形态 | 硬要求 |
|---|---|---|
| `npx` | `bin` 指向 `dist/index.js`，首行 `#!/usr/bin/env node` | 宿主用 `npx -y {service}-mcp-server` 拉起 |
| `uvx` / `pip` | Python 可执行入口 | `MCPServer.run()`（官方 `mcp` 2.x）或 `FastMCP.run()`（PyPI `fastmcp`）直接可跑；装之前 `pip show mcp` 确认 |
| Docker | `docker run -i --rm --env-file .env <image>` | 必须 `-i`，否则 stdin 立刻 EOF |
| Registry | `server.json`：`$schema`、`packages[{registryType, identifier, version, transport.type, packageArguments}]` | 同一服务器可同时发 npm / pypi / nuget |
| MCPB | `mcpb/manifest.json`：`manifest_version`、`server.entry_point`、`mcp_config.command/args/platform_overrides`、`tools_generated` | 桌面端一键安装 |

服务器**名字**不带版本号（`slack-mcp-server`，不是 `slack-mcp-server-v2`），版本只落在 `package.json` / `McpServer({version})` / `server.json`。完整打包、CI、日志与工具面收敛规则见 `references/engineering.md`。

## 红旗清单（出现即停下）

- 你把 `console.log` / `print` 写进了 stdio 服务器
- 工具名是 `send_message`、`users`、`data` 这类通用名，模型无法判断边界（前缀只是可读性手段，别当唯一性保证）
- description 只有一句「Searches users.」，或描述了实现不支持的参数
- 列表工具没有 `limit`，或 `limit` 没有上限
- 响应超限时你静默切了字符串：既没有 `truncated` 标记，也没有 `next_offset` / `start_index` 续读参数
- 错误处理直接 `throw` 上游原始 response 或堆栈；新服务器选了 SSE；HTTP 入口在 module scope 复用同一个 `McpServer` 实例
- 你打算把 20 个 REST 端点一比一包成 20 个 Tool

## 检查清单

- [ ] 每个能力已按判定树归入 Tool / Resource / Prompt，且 Resource 只读
- [ ] 服务器名符合 `{service}_mcp` 或 `{service}-mcp-server` 且无版本号；工具名符合规范底线（`A-Za-z0-9_-.`、1–128、同 server 唯一，均 SHOULD 措辞）且整台 server 风格一致（默认 snake_case + 动词开头）
- [ ] 每个 description 含五段式：做什么 / 返回什么 / 兄弟工具 / 示例 / 失败恢复
- [ ] 每字段有 `.describe()`，约束在 schema 而非 prose，必填最少
- [ ] `strictObject` 或 `extra="forbid"` 已开启，未知参数被拒（且被拒时是 `-32602`，不是你手写的 `isError`）
- [ ] 每个返回数据的工具都有 `response_format` enum 且默认 markdown
- [ ] 列表工具有 `limit`(1–100, 默认 20) / `offset`，返回 `total`+`count`+`has_more`(+`next_offset`)；这些是**应用层**字段，未与协议 `nextCursor`/`ttlMs`/`cacheScope` 混进同一 schema
- [ ] 全服务器分页字段名统一，没有 `total` 与 `total_count` 混用
- [ ] 响应尺寸上限已选一种做法（条目级裁剪 + `truncated: true`，或字符级切片 + `start_index`），续读参数指回第一个未返回项
- [ ] `outputSchema` 只出现在恒返回 JSON 的工具上；每条结果都有 `content`，`structuredContent` 伴随同数据 JSON 文本（SHOULD，SDK 会自动镜像）
- [ ] 三类错误（非法 ID / 空或超长查询 / 上游 429 或超时）文本可恢复且无堆栈
- [ ] stdio 服务器零 stdout 写入，日志全部走 stderr
- [ ] 密钥来自环境变量，启动即校验，缺失则 stderr + exit(1)
- [ ] HTTP 用 factory 每请求新建实例，两个并发请求不报 `-32603`
- [ ] 路径与命令参数已做 realpath 白名单与注入防护
- [ ] smoke 脚本存在，且断言「非法输入被拒」与工具名集合不漂移
- [ ] 10 题结果门已跑通，答案可严格字符串比对
- [ ] 分发元数据（`bin`/`engines`/`server.json` 或 `mcpb/manifest.json`）齐备

## 参考文件

- `references/design.md` — 三 primitive 判定树与常见误用、传输决策表、单/多服务器边界、Resource URI 安全、Prompt 边界
- `references/tool-contract.md` — 命名三层、description 五段式正反例、JSON Schema、双通道、分页（协议层 vs 应用层）、响应尺寸上限两种做法、outputSchema 陷阱、错误三分界
- `references/engineering.md` — 配置与密钥、打包分发、版本、日志、测试三层、CI、安全清单、工具面收敛
- `references/evaluation.md` — 结果门、10 维评分表与可执行检查方法、一票否决、出题约束、评级阈值
- `references/evidence.md` — 每条规则对应的证据文件与统计数字，含 microsoft/mcp 与 github-mcp-server 旁证
- `assets/templates/typescript-server.md` — 完整 TS 骨架（stdio + Streamable HTTP 双入口、分页、裁剪、错误返回）
- `assets/templates/python-server.md` — 完整官方 SDK `MCPServer` 骨架（pydantic 模型、docstring 转 description、双 transport；`fastmcp` 独立包路线另注）
