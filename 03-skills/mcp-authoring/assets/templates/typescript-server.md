# TypeScript MCP 服务器骨架（stdin 与 Streamable HTTP 双入口）

目标：复制即可跑通的最小完整实现。包含分页、响应尺寸上限（工程建议，非规范）、双格式返回、错误恢复、只读 Resource 与 HTTP/stdio 双入口。

API 形态对齐 SDK v2（`@modelcontextprotocol/server` + `zod/v4`）。带「以官方 SDK 版本为准」标记的位置，安装后先核对导入路径与签名。

## 1. package.json

```json
{
  "name": "example-mcp-server",
  "version": "1.0.0",
  "type": "module",
  "bin": { "example-mcp-server": "dist/index.js" },
  "files": ["dist"],
  "engines": { "node": ">=20" },
  "scripts": {
    "build": "tsc",
    "typecheck": "tsc --noEmit",
    "smoke": "node --experimental-strip-types scripts/smoke.ts",
    "start": "node dist/index.js",
    "start:http": "TRANSPORT=http node dist/index.js"
  },
  "dependencies": {
    "@modelcontextprotocol/express": "^2.0.0",
    "@modelcontextprotocol/node": "^2.0.0",
    "@modelcontextprotocol/server": "^2.0.0",
    "zod": "^4.2.0"
  },
  "devDependencies": {
    "@modelcontextprotocol/client": "^2.0.0",
    "typescript": "^5.6.0"
  }
}
```

`bin` 指向 `dist/index.js`、`engines` 写 Node ≥20、`zod` 走 v4（Standard Schema；`^4.2.0` 是 mcp-builder 建议的下限，官方仓库用 catalog 锁、未在包内写死小版本）。stdio-only 时不装 `@modelcontextprotocol/express` 与 `@modelcontextprotocol/node`。

## 2. src/index.ts

```typescript
#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import * as z from "zod/v4";

// ---------- 配置：密钥只从环境变量来，启动即校验 ----------
const API_BASE_URL = process.env.API_BASE_URL ?? "https://api.example.com/v1";
const API_KEY = process.env.EXAMPLE_API_KEY;
const CHARACTER_LIMIT = 25_000;                                      // 工程建议的默认值，非规范（见 references/tool-contract.md §6）
const TRANSPORT = process.env.TRANSPORT ?? "stdio";
if (!API_KEY) {
  console.error("EXAMPLE_API_KEY environment variable is required");
  process.exit(1);
}

// ---------- 唯一的上游出口：鉴权 / 超时 / 错误集中在 module scope ----------
class ApiError extends Error {
  constructor(readonly status: number) { super(`HTTP ${status}`); }
}

async function apiRequest<T>(path: string, params: Record<string, string | number>, signal: AbortSignal): Promise<T> {
  const url = new URL(path, `${API_BASE_URL}/`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, String(v));
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${API_KEY}`, Accept: "application/json" },
    signal: AbortSignal.any([signal, AbortSignal.timeout(30_000)])   // 客户端取消 或 30s 超时
  });
  if (!res.ok) throw new ApiError(res.status);                       // 保留状态码，供上层映射恢复动作
  return (await res.json()) as T;
}

function httpErrorMessage(status: number): string {
  switch (status) {
    case 401: return "Error: The Example API rejected the API key. Check that EXAMPLE_API_KEY is valid.";
    case 403: return "Error: Permission denied: this API key cannot access that resource.";
    case 404: return "Error: Not found. Check the ID; example_search_users returns valid user IDs.";
    case 429: return "Error: Rate limit exceeded. Wait a minute before making more requests.";
    default:  return `Error: The Example API returned HTTP ${status}.`;
  }
}

// ---------- schema：同时产出 JSON Schema、运行时校验、handler 类型 ----------
// z.strictObject = z.object + 拒绝未知字段（Zod 4）；不用 strict 时模型幻觉的参数会被静默忽略
const ResponseFormat = { MARKDOWN: "markdown", JSON: "json" } as const;

const UserSchema = z.object({
  id: z.string(), name: z.string(), email: z.string(), team: z.string().optional(), active: z.boolean()
});

const SearchInput = z.strictObject({                                  // strict：拒绝幻觉参数
  query: z.string().min(2).max(200).describe("Text to match against user names and emails, e.g. 'john'"),
  limit: z.number().int().min(1).max(100).default(20).describe("Maximum number of users to return"),
  offset: z.number().int().min(0).default(0).describe("Number of matches to skip, for pagination"),
  response_format: z.enum(ResponseFormat).default(ResponseFormat.MARKDOWN)
    .describe("'markdown' for readable text, 'json' for structured data")
});

// ---------- 分页 + 尺寸上限：做法① 条目级裁剪 + 显式 truncated 信号 ----------
type User = z.infer<typeof UserSchema>;
type Page = { total: number; count: number; offset: number; users: User[]; has_more: boolean; next_offset?: number; truncated?: true };

function toPage(users: User[], total: number, offset: number): Page {
  const hasMore = total > offset + users.length;                      // 有更多才给 next_offset
  return { total, count: users.length, offset, users, has_more: hasMore,
           ...(hasMore ? { next_offset: offset + users.length } : {}) };
}

function renderMarkdown(page: Page, query: string): string {
  if (page.users.length === 0) return `No users match '${query}'. Try a shorter or different query.`;
  const lines = [`# Users matching '${query}'`, `Showing ${page.count} of ${page.total}.`, ""];
  for (const u of page.users) {
    lines.push(`## ${u.name} (${u.id})`, `- Email: ${u.email}`);
    if (u.team) lines.push(`- Team: ${u.team}`);
    lines.push("");
  }
  if (page.next_offset !== undefined) {
    lines.push(`More results: call again with offset=${page.next_offset}.`);   // 可执行的下一步
  }
  return lines.join("\n");
}

// ---------- factory：stdio 每连接调一次；HTTP 每请求调一次 ----------
function createServer(): McpServer {
  const server = new McpServer({ name: "example-mcp-server", version: "1.0.0" });

  server.registerTool("example_search_users", {
    title: "Search Users",
    description: `Search Example users by name or email.
Returns one page of matches. When more matches exist, the result gives next_offset — call again with that offset.
Use example_get_user instead when you already have a user ID.
Examples:
  - "Find people on the marketing team" -> query="marketing"
On empty results, retry with a shorter or different query.`,
    inputSchema: SearchInput,
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  }, async ({ query, limit, offset, response_format }, ctx) => {
    try {
      const data = z.object({ users: z.array(UserSchema), total: z.number() })
        .parse(await apiRequest<unknown>("users/search", { q: query, limit, offset }, ctx.mcpReq.signal));

      let users = data.users.slice(0, limit);
      let page = toPage(users, data.total, offset);
      let text = response_format === ResponseFormat.JSON
        ? JSON.stringify(page, null, 2) : renderMarkdown(page, query);
      while (users.length > 1 && text.length > CHARACTER_LIMIT) {      // 对半收缩条目并重算分页
        users = users.slice(0, Math.ceil(users.length / 2));
        page = toPage(users, data.total, offset);
        text = response_format === ResponseFormat.JSON
          ? JSON.stringify(page, null, 2) : renderMarkdown(page, query);
      }
      if (users.length < data.users.slice(0, limit).length) {          // 显式截断信号 + 续读位置
        page = { ...page, truncated: true, has_more: true, next_offset: offset + users.length };
        text = response_format === ResponseFormat.JSON
          ? JSON.stringify(page, null, 2) : renderMarkdown(page, query);
      }
      return { content: [{ type: "text", text }] };
    } catch (error) {
      const message = error instanceof ApiError ? httpErrorMessage(error.status)
        : `Error: ${(error as Error).message}. Retry with a shorter query.`;
      return { isError: true, content: [{ type: "text", text: message }] };   // 工具错误，模型可见
    }
  });

  server.registerTool("example_get_user", {
    title: "Get User",
    description: "Get one Example user by ID. Use example_search_users to find valid user IDs.",
    inputSchema: z.strictObject({ user_id: z.string().min(1).describe("User ID, e.g. 'U123456789'") }),
    outputSchema: UserSchema,                                         // 仅因该工具永远返回 JSON 才声明
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  }, async ({ user_id }, ctx) => {
    try {
      const user = UserSchema.parse(                                     // 校验 + 丢掉 schema 外字段
        await apiRequest<unknown>(`users/${encodeURIComponent(user_id)}`, {}, ctx.mcpReq.signal));
      return { content: [{ type: "text", text: JSON.stringify(user, null, 2) }], structuredContent: user };
    } catch (error) {
      const message = error instanceof ApiError ? httpErrorMessage(error.status)
        : `Error: ${(error as Error).message}.`;
      return { isError: true, content: [{ type: "text", text: message }] };
    }
  });

  // 只读、URI 可寻址 → Resource（不参与模型决策循环）
  server.registerResource("user", "example://users/{user_id}", {
    title: "Example user",
    description: "Read one user record as JSON by user ID.",
    mimeType: "application/json"
  }, async (uri, { user_id }) => {
    const user = UserSchema.parse(await apiRequest<unknown>(`users/${encodeURIComponent(user_id)}`, {}, AbortSignal.timeout(30_000)));
    return { contents: [{ uri: uri.href, mimeType: "application/json", text: JSON.stringify(user, null, 2) }] };
  });

  return server;
}

// ---------- 入口 ----------
if (TRANSPORT === "http") {
  const { createMcpExpressApp } = await import("@modelcontextprotocol/express");   // 以官方 SDK 版本为准
  const { toNodeHandler } = await import("@modelcontextprotocol/node");            // 以官方 SDK 版本为准
  const { createMcpHandler } = await import("@modelcontextprotocol/server");
  const handler = createMcpHandler(createServer);                    // 每请求新建实例 → 无状态可扩容
  const app = createMcpExpressApp();                                 // 默认校验 Host/Origin，防 DNS rebinding
  const nodeHandler = toNodeHandler(handler);
  app.all("/mcp", (req: any, res: any) => void nodeHandler(req, res, req.body));
  const port = Number(process.env.PORT ?? 3000);
  const host = process.env.HOST ?? "127.0.0.1";                      // 绑 0.0.0.0 必须显式给 allowedHosts
  app.listen(port, host, () => console.error(`listening on ${host}:${port}/mcp`));
} else {
  serveStdio(createServer);
  console.error("running on stdio");                                 // 日志只进 stderr
}
```

## 3. 服务器仓库中的 scripts/smoke.ts（自建，不属于本技能包）

```typescript
import { strict as assert } from "node:assert";
import { Client } from "@modelcontextprotocol/client";                       // 以官方 SDK 版本为准
import { getDefaultEnvironment, StdioClientTransport } from "@modelcontextprotocol/client/stdio";

const client = new Client({ name: "smoke-test", version: "1.0.0" });
await client.connect(new StdioClientTransport({
  command: "node", args: ["dist/index.js"],
  env: { ...getDefaultEnvironment(), EXAMPLE_API_KEY: process.env.EXAMPLE_API_KEY ?? "" }
}));

const { tools } = await client.listTools();
assert.deepEqual(tools.map(t => t.name).sort(), ["example_get_user", "example_search_users"]);  // 契约不漂移
assert.ok(tools.every(t => (t.description ?? "").length > 60), "every tool needs a real description");

const ok = await client.callTool({ name: "example_search_users",
  arguments: { query: "john", limit: 5, response_format: "json" } });
assert.ok(!ok.isError, `search failed: ${JSON.stringify(ok.content)}`);

// JSON Schema 结构错 → 协议错误 -32602（客户端直接拒绝），不是 isError 结果
for (const args of [{ query: "j" }, { query: "john", bogus: 1 }]) {
  await assert.rejects(
    () => client.callTool({ name: "example_search_users", arguments: args }),
    (err: any) => err?.code === -32602, `invalid arguments must be rejected with -32602: ${JSON.stringify(args)}`
  );
}

await client.close();
console.log("smoke ok");
```

## 4. 使用顺序

1. `npm install` → `npm run build` → `npm run smoke`（三步全绿再往下）。
2. 本地探索：`npx @modelcontextprotocol/inspector node dist/index.js`，只看 `tools/list` 的 schema 与描述是否自解释。
3. 远程形态：`TRANSPORT=http HOST=127.0.0.1 PORT=3000 EXAMPLE_API_KEY=... npm start`，然后 `curl -i -X POST localhost:3000/mcp -H 'Content-Type: application/json' -H 'Host: evil.example'`，必须被 Host 校验拒绝。
4. 发布前跑 10 题结果门与检查清单（见 SKILL.md 与 references/evaluation.md）。

## 5. 已知版本敏感点

| 位置 | 风险 | 做法 |
|---|---|---|
| `@modelcontextprotocol/*` 子包路径 | v1 为 `@modelcontextprotocol/sdk/server/mcp.js` 等 | 装包后核对 `package.json` 的 `exports`；v1 代码用 `npx @modelcontextprotocol/codemod@latest v1-to-v2 .` 迁移 |
| 发布包名 | TS SDK **仓库根** `package.json` 写的是 `"name":"@modelcontextprotocol/sdk","version":"2.0.0-alpha.0","private":true`——别当发布包名 | 发布包是 `@modelcontextprotocol/server` / `@modelcontextprotocol/client`（2.5.0） |
| `zod` 版本 | 官方仓库用 catalog 锁，包内未声明 `^4.2.0` | 用 v4（Standard Schema）；`^4.2.0` 只是 mcp-builder 建议下限 |
| `registerResource` 第三参签名（`{ title, description, mimeType }`） | 不同版本字段名可能不同 | 以官方 SDK 版本为准 |
| `ctx.mcpReq.signal` | v1 为 `extra.signal` | 以官方 SDK 版本为准 |
| `createMcpExpressApp` / `toNodeHandler` | 可能合并到单一包 | 以官方 SDK 版本为准；stdio-only 项目不引入这两个包 |
| 顶层 `await import` | 需要 ESM（`"type": "module"`） | 不想用 ESM 时改成静态 import |
