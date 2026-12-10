# 工具契约规范（命名 / description / schema / 分页 / token / 错误）

工具契约是 MCP 服务器的**公开 API**。模型看不到你的源码、看不到你的 README，只看 `tools/list` 返回的名字、description 与 JSON Schema。本文件给出可直接判定「合格 / 不合格」的规则。

## 1. 命名规则

分三层，别把工程建议当成规范要求（`02-analysis/notes/04-mcp-ecosystem.md` A / F 节）。

**① 规范底线**（`server/tools.mdx:314-325`，规范本身是 SHOULD 措辞）

| 规则 | 强度 | 判据 |
|---|---|---|
| 字符集 | SHOULD | `A-Za-z0-9_-.`；Python SDK 对违规名只 warning 不拒绝（"Tool registration will proceed"） |
| 长度 | SHOULD | 1–128 字符 |
| 唯一性 | MUST | 同一 server 内不重复，大小写敏感 |
| 版本稳定性 | 工程硬性 | 已发布工具名不得改名（见 §1.2）——这是契约稳定性，不是协议要求 |

**② 同 server 一致性**（推荐，非规范）

| 规则 | 判据 |
|---|---|
| 风格统一 | 整台服务器用一种风格。`snake_case` 是合理默认；官方 TS 示例用 kebab（`calculate-bmi`），awslabs 明文「推荐 snake_case，但接受 kebab/Pascal，只要 server 内一致」 |
| 动词开头 | `get` / `list` / `search` / `create` / `update` / `delete` / `export` / `run` 之一，模型对动词有先验 |
| 长度预算 | ≤32 字符为宜（客户端 UI 宽度 + 日志对齐 + `name+description` token 成本）。32 是本包工程约定，不是规范 |
| 具体性 | 能从名字反推「什么时候该调它」 |

**③ 服务前缀**（只在聚合场景谈）：规范**没有**要求前缀；多服务器同时挂载时的撞名，由**客户端**给工具名加前缀消歧（`server/tools.mdx:327-337`）。自己加 `{service}_` 的理由是可读性与一致性，不是唯一性保证。

### 1.1 正反例

| 反例 | 问题 | 正例 |
|---|---|---|
| `send_message` | 通用名，模型无法判断作用域（聚合期靠客户端前缀消歧，不是规范违规） | `slack_send_message` |
| `searchUsers` / `SearchUsers` | 与同 server 的 snake_case 混用，一致性与跨语言工具链成本（规范层面合法） | `example_search_users` |
| `users` / `data` / `query` | 名词、无动作，无法判断何时调用 | `example_search_users` |
| `tool1` / `helper` / `misc` | 零语义 | 按动词 + 资源重命名，或删除 |
| `get_user_info_by_user_id_and_include_teams` | 参数编码进名字，参数一演化就破坏兼容 | `example_get_user` + `include` 参数 |
| `api_call` / `request` / `proxy` | 网关型万能工具，schema 约束全丢 | 每个语义动作一个工具 |
| `issue_create` | 动词不在前，模型对 `create_*` 有先验 | `github_create_issue` |

### 1.2 已发布工具名的处理

| 操作 | 判定 | 做法 |
|---|---|---|
| 改名 | breaking change | 新增新名字工具 + 旧名字保留一个版本周期并标 deprecated 描述 + 升 major + CHANGELOG |
| 新增可选参数（带 default） | 非破坏 | 同版本内可发 |
| 新增必填参数 | breaking | 升 major；优先改成可选参数 + 缺省行为 |
| 删除参数 / 收窄 enum | breaking | 升 major + CHANGELOG |
| 修改 description | 非破坏（但影响选对率） | 需重跑 10 题结果门 |

## 2. description 五段式

模型只读 `description` 来决定「调不调、调哪个」。原文要求：narrowly and unambiguously describe functionality；precisely match actual functionality；Say what it does, what it returns, when to use a sibling tool instead, and give one or two example requests。**两边来源不对称**：TS 的 JSDoc 注释不会被提取（必须显式写 `description`）；Python 侧 docstring **会**成为 description（`description or fn.__doc__ or ""`）。

| 段 | 必须写什么 | 禁止写什么 |
|---|---|---|
| ① 做什么 | 动词 + 对象 + 范围边界，一句 | 实现细节、上游端点 URL、类名 |
| ② 返回什么 | 返回形态 + 分页语义（`next_offset` 怎么用） | 逐字段罗列（那是 schema 的活） |
| ③ 兄弟工具 | 显式排斥：什么时候改用另一个工具 | 「也可以试试……」这类含糊建议 |
| ④ 示例 | 1–2 个「自然语言 → 参数映射」 | 虚构参数、与 schema 不一致的示例 |
| ⑤ 失败恢复 | 空结果 / 校验失败 / 限流时怎么重试 | 堆栈、内部错误码字典 |

合格样板：

```text
Search Example users by name or email.
Returns one page of matches. When more matches exist, the result gives next_offset — call again with that offset.
Use example_get_user instead when you already have a user ID.
Examples:
  - "Find people on the marketing team" -> query="marketing"
On empty results, retry with a shorter or different query.
```

| 反例 | 为什么坏 |
|---|---|
| `Searches users.` | 无法区分 search / list / get，模型只能猜 |
| `This tool calls GET /v2/users/search of the Example API.` | 泄漏实现细节，零任务语义 |
| `Get data.` / `Manage users.` | 宽泛到不可判定，模型会误用 |
| 描述说「支持按 team 过滤」但实现忽略 `team` | 违反 precisely match actual functionality，最致命的信任破坏 |
| 把 20 个参数全写进 description 正文 | 参数文档属于字段 `.describe()`，正文只讲「何时用 / 返回什么」 |
| 用 JSDoc / 注释代替 description（TS） | 不会被提取，模型看到空描述 |

长度预算：单工具 description 控制在 **300–800 字符**。超 1000 字符时优先删掉「实现解释」，保留五段结构。

## 3. JSON Schema 设计

| # | 规则 | 落地 |
|---|---|---|
| 1 | 必填最少化 | 只有「缺了就无法构造有意义调用」的字段才 required，其余给 default |
| 2 | 约束进 schema | `min/max/pattern/enum/int` 由 SDK 前置校验，失败不进 handler |
| 3 | 每字段必须 `.describe()` | 这是模型唯一能拿到的字段级文档，且必须给示例值 |
| 4 | 枚举优于自由字符串 | `response_format`、`status`、`sort_by` 一律 enum |
| 5 | 拒绝未知字段 | TS `z.strictObject({...})`（Zod 4）、Python `ConfigDict(extra="forbid")` |
| 6 | 参数名面向语义 | 用 `subscription` 而非 `subscriptionId`（同时接受 ID 与名字）；用 `resourceGroup` 而非 `resourceGroupName`；资源名用单数 `server` 而非 `serverName`；删掉无意义的 `-name` 后缀 |

一份 schema 同时产出三样：给客户端的 JSON Schema、运行时校验、handler 参数类型。

```typescript
const SearchUsersInput = z.strictObject({
  query: z.string().min(2).max(200).describe("Text to match against user names and emails, e.g. 'john'"),
  limit: z.number().int().min(1).max(100).default(20).describe("Maximum number of users to return"),
  offset: z.number().int().min(0).default(0).describe("Number of matches to skip, for pagination"),
  response_format: z.enum(["markdown", "json"]).default("markdown")
    .describe("'markdown' for readable text, 'json' for structured data")
});
```

```python
class UserSearchInput(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, validate_assignment=True, extra="forbid")
    query: str = Field(..., description="Search string to match against names/emails, e.g. 'john'",
                       min_length=2, max_length=200)
    limit: int = Field(default=20, description="Maximum results to return", ge=1, le=100)
    offset: int = Field(default=0, description="Number of results to skip for pagination", ge=0)
    response_format: ResponseFormat = Field(default=ResponseFormat.MARKDOWN,
                                            description="'markdown' for humans, 'json' for programs")
```

校验失败的真实分界（别写错）：**JSON Schema 结构错**（类型 / 长度 / 未知参数）在 handler 之前被 SDK 拦下，走**协议错误 `-32602`**（TS v2 抛 `ProtocolError(InvalidParams)`），模型看不到；**业务规则错**（ID 不存在、日期在未来）才是你在 handler 里返回的 `isError: true`，模型看得到并能自纠——SEP-1303 的动机全在这里。别 try/catch 把前者包装成 `isError` 文本。

**危险参数清单（出现即扣分，命中安全一票否决相关项）**：绝对路径 / `shell` 命令字符串 / SQL 片段 / 任意 URL（SSRF）/ 无上限的 `limit` / `recursive: true` 且无深度上限 / `dry_run` 缺失的破坏性操作。

## 4. `response_format` 双通道

| 格式 | 面向 | 写法要求 |
|---|---|---|
| `markdown`（默认） | 模型阅读、人类阅读 | 标题 + 列表；时间戳转人类可读（`2024-01-15 10:30 UTC` 而非 epoch）；显示名带 ID（`@john.doe (U123456)`）；省略冗余元数据（只给一个头像 URL，不给全部尺寸） |
| `json` | 程序化处理 | 完整字段与元数据；字段名与类型跨工具一致；可直接 `JSON.parse` |

固定规则：必须是 enum 参数 + 显式 default；两个分支返回**同一份数据**（只改渲染，不改内容）；`markdown` 分支不返回 `structuredContent`；`json` 分支若声明了 `outputSchema`，**SHOULD** 同时带同数据 JSON 文本（两个官方 SDK 都会自动镜像，手写只在要自定义呈现时才必要）。

## 5. 分页：协议层与应用层是两个东西

### 5.1 协议层（`tools/list` / `resources/list` / `prompts/list`，`server/utilities/pagination.mdx`）

| 项 | 事实 |
|---|---|
| 请求字段 | `params.cursor`（**不透明**字符串；空串是合法 cursor，MUST NOT 当结束） |
| 响应字段 | `result.nextCursor`（缺省 = 没有更多）。**没有** `has_more` / `total` / `next_offset` / `next_cursor` |
| 同页必填 | `ttlMs`、`cacheScope`（`ListToolsResult.required = [tools, ttlMs, cacheScope, resultType]`） |
| 页大小 | 服务端决定，客户端 MUST NOT 假设固定页大小 |
| 非法 cursor | `-32602` |

高层 SDK 自动填 `ttlMs:0` / `cacheScope:'private'`（可用 `cacheHints` 覆盖，非法值构造期抛 `RangeError`）；**自己手写 lowlevel 的 `tools/list` 必须显式填**，否则不合规（`02-analysis/notes/04-mcp-ecosystem.md` F 节 F12）。

### 5.2 工具返回值层（应用自定义，**非协议字段**）

参照原文：Always respect the `limit` parameter；Implement pagination: offset or cursor；Never load all results into memory；Default to reasonable limits: 20-50 items is typical。字段可以自选，但同一 server 内必须一致：

| 字段 | 类型 | 约束 | 说明 |
|---|---|---|---|
| `limit` | int | 1–100，默认 20 | 入参，必须有上限 |
| `offset` | int | ≥0，默认 0 | 入参 |
| `total` | int | =0 | 全量匹配数（**同一服务器内统一用 `total` 或统一用 `total_count`，禁止混用**） |
| `count` | int | ≥0 | 本页条目数 |
| `has_more` | bool | — | 必给（应用层字段，不要塞进协议 `*Result` schema） |
| `next_offset` | int | 仅当 `has_more: true` | `has_more: false` 时**省略**（不要给 `null`） |

```json
{ "total": 150, "count": 20, "offset": 0, "items": ["..."], "has_more": true, "next_offset": 20 }
```

Markdown 分支必须在文本尾部追加可执行下一步：`More results: call again with offset=20.`；空结果必须给替代动作：`No users match 'john'. Try a shorter or different query.`

翻页正确性判据：`offset += count` 连续翻到底，条目**不重不漏**；裁剪发生后 `next_offset` 指向**第一个被排除的条目**（不是被截断的字符位置）。

## 6. 响应尺寸上限：工程建议，非规范（两种做法）

**先把性质说清：`CHARACTER_LIMIT` 不是规范字段，也不是官方 TS / Python SDK 的东西。** 它只出现在 `anthropics/skills` 的 mcp-builder 参考文档（`node_mcp_server_v2.md` / `python_mcp_server.md` / `mcp_best_practices.md`）；规范、两个官方 SDK、fastmcp、awslabs、github-mcp-server **全部没有**。本技能包提到的 25000 字符只是这个工程建议的默认值（`02-analysis/notes/04-mcp-ecosystem.md` F 节 F4）。

生产里两种做法都在用，选一种并写进 description / README：

| 做法 | 形态 | 出处 |
|---|---|---|
| ① 条目级裁剪 | 超阈值就返回**更少条目**，并在结果里给显式 `truncated: true` + `next_offset` 指向第一个被排除项；JSON 文本仍与 `structuredContent` 一致；测量口径是**实际发出的文本**（pretty-print 与分页字段都计入） | mcp-builder `node_mcp_server_v2.md` §Character Limit |
| ② 字符级切片 + 续读 | `max_length` + `start_index`：截到上限，返回 `start_index` 让模型从断点继续读；docstring 直接教模型「把 `start_index` 设成上次响应的末尾」 | awslabs `aws-documentation-mcp-server/.../server_aws.py:146-206` |

做法① 参考实现：

```typescript
const CHARACTER_LIMIT = 25_000;                       // 工程建议的默认值，非规范
let users = data.users;
let result = render(users);                          // render 同时产出 page 对象与最终发送文本
while (users.length > 1 && result.text.length > CHARACTER_LIMIT) {
  users = users.slice(0, Math.ceil(users.length / 2));  // 对半收缩条目
  result = render(users);
}
// 结果里带 truncated: true + next_offset，让模型知道被裁过、从哪继续
```

```python
def clip(items: list, render):            # render(items) -> str
    while len(items) > 1 and len(render(items)) > CHARACTER_LIMIT:
        items = items[: max(1, len(items) // 2)]
    return items, render(items)           # 同时回 truncated = len(items) < 原条目数
```

做法② 参考形态：

```python
# awslabs 的字符级续读：截断可接受，但必须回报断点
text = full_text[: params.max_length]
return {"content": text, "truncated": params.start_index + len(text) < len(full_text),
        "start_index": params.start_index + len(text) if params.start_index + len(text) < len(full_text) else None}
```

**唯一硬要求**（可用性判断，非规范）：截断必须有**信号** + **续读参数**。静默截一半、不告诉模型被截了、也不给续读位置——这才是比报错更坏的做法：截断后的 JSON 不再可解析、Markdown 结构破损，模型会基于残缺数据自信作答。做法①② 都不违反这条。

高价值替代模式：

| 反模式 | 后果 | 替代设计 |
|---|---|---|
| `get_logs()` 返回整个日志文件 | 一次调用打爆上下文 | `pattern`（正则 / 子串）+ `tail_lines`（默认 100）+ `max_bytes` 上限 |
| 返回完整 HTTP 响应含 headers 与重定向链 | token 浪费在模型不用的字段 | 只回 `status` + 关键字段 + 分页 |
| 返回 base64 附件 | 数百 KB 纯噪声 | 返回 `uri` / `path` 引用，让模型按需取 |
| 返回全量明细让模型自己数 | 计数类问题极耗 token | 返回 `count` / `sum` / `top_n` 聚合 |
| 无字段选择参数 | 返回全部再裁剪 | `fields=["id","name"]` 可选参数 |

首行摘要模式：`Found 150 users (showing 20)`——先给规模，再让模型决定是否翻页。

## 7. `outputSchema` / `structuredContent`

| # | 规则 | 违反后果 |
|---|---|---|
| 1 | 有 `structuredContent` 时，**SHOULD** 同时把同一份数据以 JSON 序列化后放进 text block（规范是 SHOULD，不是 MUST）。两个官方 SDK 都会自动兜底：TS v2 只给 structuredContent 时自动镜像成 text，Python `convert_result` 总先造 unstructured_content——手写重复文本只在需要自定义呈现时才必要 | 无（但别以为「不写就违规」） |
| 2 | `outputSchema` **只声明在「永远返回 JSON」的工具上** | 双格式工具声明它 → Markdown 分支缺 `structuredContent`，SDK 用 output validation error 替换成功结果 |
| 3 | 规范**不隐含** `additionalProperties: false`：要严格就自己写进 schema。`UserSchema.parse(raw)` 仍是最省事的严格化手段（顺手丢掉 schema 之外的字段），但那是 Zod 的行为，不是 `outputSchema` 的规范语义 | 以为有隐含约束 → 上游多字段静默透传 |
| 4 | Python 无 `outputSchema` 一等支持时，用返回类型（`TypedDict` / pydantic model）达成同等效果 | 无 schema 可声明，客户端拿不到结构 |
| 5 | `outputSchema` 根**不必是 object**：数组 / 标量合法（规范给了 `list_users` 数组例子；TS v2 为旧对端把非对象根包一层，Python 把标量包成 `{"result": ...}`） | 把数组结果硬包成对象，白造一层 |
| 6 | `CallToolResult` 的 `content` 与 `resultType` 是**必填**：只给 `structuredContent` 也必须给 `content`；手写 lowlevel handler 时 `resultType: "complete"` 不能省（高层 SDK 自动填） | 不合规，客户端解析失败 |

```typescript
// 恒返回 JSON 的工具：声明 outputSchema 是安全的
server.registerTool("example_get_user", {
  title: "Get User",
  description: "Get one Example user by ID. Use example_search_users to find valid IDs.",
  inputSchema: z.strictObject({ user_id: z.string().min(1).describe("User ID, e.g. 'U123456789'") }),
  outputSchema: UserSchema,
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
}, async ({ user_id }, ctx) => {
  const user = UserSchema.parse(await apiRequest(`users/${encodeURIComponent(user_id)}`, {}, ctx.mcpReq.signal));
  return { content: [{ type: "text", text: JSON.stringify(user, null, 2) }], structuredContent: user };
});
```

`UserSchema.parse()` 一举两得：校验上游数据 + 丢掉 schema 之外的字段。注意这是 **Zod 的行为**，不是 `outputSchema` 的规范语义——schema 里要严格就显式写 `additionalProperties: false`。

## 8. 错误信息写法

模板：`Error: <发生了什么>. <为什么（可从输入推断的就写）>. <怎么恢复——给出具体参数或工具名>`。官方句式：`Error: ${error.message}. Try using filter='active_only' to reduce results.`

```typescript
function httpErrorMessage(status: number): string {
  switch (status) {
    case 401: return "Error: The Example API rejected the API key. Check that EXAMPLE_API_KEY is valid.";
    case 403: return "Error: Permission denied: this API key cannot access that resource.";
    case 404: return "Error: Not found. Check the ID; example_search_users returns valid user IDs.";
    case 429: return "Error: Rate limit exceeded. Wait a minute before making more requests.";
    default:  return `Error: The Example API returned HTTP ${status}.`;
  }
}
```

| 反例 | 问题 | 正例 |
|---|---|---|
| `Error: 404` | 无恢复动作 | `Error: No user with ID 'U999'. Call example_search_users with query='<name>' to find valid IDs.` |
| `throw new Error(JSON.stringify(response))` | 泄漏内部结构与可能敏感的 header | 只抛「状态码 + 恢复动作」 |
| `Something went wrong.` | 模型只能盲重试，浪费轮次 | 指明具体参数约束与替代工具 |
| 把堆栈写进 tool result | 泄漏文件路径与依赖版本 | 堆栈只进服务端 stderr 日志 |

**三层错误必须分清**（`02-analysis/notes/04-mcp-ecosystem.md` F 节 F7）：

| 通道 | 载体 | 模型可见 | 用途 |
|---|---|---|---|
| 结构校验错 | JSON-RPC error **`-32602`**（TS v2 `ProtocolError(InvalidParams)`） | 否（客户端直接拒绝） | JSON Schema 层错：类型 / 长度 / 未知参数。SDK 在 handler 之前拦下，你写不出来也接不住 |
| Tool error（业务） | `isError: true` 的 tool result | 是 | 业务规则 / 上游失败（ID 不存在、日期在未来、429、超时），文本必须含恢复动作 |
| Protocol error（其他） | JSON-RPC error response | 否（客户端应用处理） | 仅用于 Resource / Prompt 这类没有 `isError` 通道的场景 |

## 9. 一致性审查命令

```bash
# 工具名格式（期望全部命中或全部不命中，混用即不一致）
grep -rhoE 'registerTool\("([^"]+)"' src | sed 's/.*"\(.*\)"/\1/' | sort | uniq -c
grep -rhoE '@mcp\.tool\(name="([^"]+)"' src

# 分页字段名混用
grep -rn "total_count" src; grep -rn '"total"' src

# stdout 污染（stdio 服务器必须为空）
grep -rn "console\.log\|^\s*print(" src

# 危险参数
grep -rniE "shell|exec\(|subprocess|eval\(|\.\." src | grep -v test
```
