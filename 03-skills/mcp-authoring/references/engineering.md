# 工程化：配置、打包、版本、日志、测试、CI、安全、工具面收敛

工具契约决定模型能不能用对，工程化决定这个服务器能不能长期活下去。以下每条都可机械检查。

## 1. 配置与环境变量

| # | 规则 | 检查方法 |
|---|---|---|
| 1 | 密钥全部来自环境变量，代码零硬编码 | `grep -rniE "(api_key|token|secret)\s*=\s*[\"']" src` 必须无命中 |
| 2 | 启动即校验必需变量，缺失时 stderr 打印 + `exit(1)`（fail fast） | 不带变量启动，进程必须非零退出且提示变量名 |
| 3 | 每个配置项有默认值且有文档 | `API_BASE_URL`、`PORT`、`TRANSPORT`、`LOG_LEVEL` 出现在 README/`--help` |
| 4 | 禁止把整个 options 对象打进日志（可能含敏感值） | `grep -rn "console.log(options)\|logger.info(options)" src` 无命中 |
| 5 | 客户端拉起子进程时只传安全默认环境 | TS 用 `getDefaultEnvironment()` 再显式追加业务变量（仅 `PATH`/`HOME` 等），自检脚本必须显式传 `env` |
| 6 | 配置与代码分离 | 不读用户目录下的隐式配置文件；路径类配置显式传入 |

```typescript
// fail fast：启动即校验，而不是首次调用才 401
const API_KEY = process.env.EXAMPLE_API_KEY;
if (!API_KEY) { console.error("EXAMPLE_API_KEY environment variable is required"); process.exit(1); }
const BASE_URL = process.env.API_BASE_URL ?? "https://api.example.com/v1";   // 有默认值且可覆盖
const TRANSPORT = process.env.TRANSPORT ?? "stdio";                          // stdio | http
```

```python
import os, sys, logging
API_KEY = os.environ.get("EXAMPLE_API_KEY")
if not API_KEY:
    print("EXAMPLE_API_KEY environment variable is required", file=sys.stderr)
    sys.exit(1)
```

## 2. 依赖与打包

| 通道 | 形态 | 硬要求 |
|---|---|---|
| `npx` | `package.json` 的 `bin` 指向 `dist/index.js`，文件首行 `#!/usr/bin/env node` | 宿主命令为 `npx -y {service}-mcp-server`；`files` 只包含 `dist`；`prepare`/`prepublishOnly` 里跑 build |
| `uvx` / `pip` | `pyproject.toml` 的 `[project.scripts]` 指向入口函数 | `MCPServer.run()`（官方 `mcp` 2.x）或 `FastMCP.run()`（PyPI 独立包 `fastmcp`）直接可跑；构建产物不能依赖本地路径 |
| Docker | `docker run -i --rm --env-file .env <image>` | 必须 `-i` 保持 stdin 打开，否则 stdio 立刻 EOF；镜像里不放 `.env` |
| MCPB bundle | `mcpb/manifest.json` | 桌面端一键安装 |
| Registry | `server.json` | 可同时发 npm / pypi / nuget |

| 打包反例 | 后果 |
|---|---|
| `bin` 指向 `src/index.ts` | 宿主没有 TS 运行时，直接失败 |
| 缺 `#!/usr/bin/env node` | `npx` 拉起时 Permission denied / 静默无输出 |
| stdio-only 服务器拖入 `express` 等 HTTP 依赖 | 安装体积与攻击面无谓增加（原文明确：A stdio-only server can drop `express`） |
| 不写 `engines` | 用户用 Node 18 跑，`fetch`/`AbortSignal.any` 行为不一致 |
| `zod` 用 `^4.0` 或 `^4.1` | 4.0–4.1 类型检查失败，4.1.13 之前会**丢掉 `.describe()` 文本**（模型失去字段文档） |
| `.env` 打进镜像或 git | 密钥泄漏（一票否决） |

依赖下限：Node ≥20；`zod` v4（Standard Schema；`^4.2.0` 只是 mcp-builder 建议的下限，官方仓库用 catalog 锁、未在包内写死小版本）；Python 侧固定 `mcp>=2,<3` 与 `pydantic>=2` 的具体版本区间并锁 lockfile。**Python 依赖版本敏感**：`mcp` 2.x 里 `mcp/server/fastmcp.py` 是只抛 `ModuleNotFoundError` 的墓碑文件，正解是 `from mcp.server import MCPServer`；`FastMCP` 属于 PyPI 独立包 `fastmcp`（Apache-2.0、Python ≥3.11），两者不可混用。装之前先 `pip show mcp` 确认主版本。

## 3. 版本与分发元数据

| 规则 | 内容 |
|---|---|
| 名字不带版本号 | `slack-mcp-server`，**不是** `slack-mcp-server-v2`；不写日期 |
| 版本落三个位置 | `package.json` / `pyproject.toml`、`McpServer({ version })`（Python 侧 `MCPServer` 元数据）、`server.json`；三处必须一致 |
| Tool 是公开契约 | 重命名 / 删参数 / 收窄 enum = breaking change → 升 major + CHANGELOG 条目 |
| CHANGELOG 可机读 | 一个变更一个文件（microsoft/mcp 用 `changelog-entries/*.yaml`），CI 校验格式 |
| 预发布 | 用 `-alpha`/`-beta` 后缀，不覆盖已有版本号 |

`server.json` 必须字段：

| 字段 | 内容 |
|---|---|
| `$schema` | `.../server.schema.json` |
| `name` | 与包名 / 服务器名一致 |
| `version` | 与包版本一致 |
| `packages[]` | `registryType`（npm / pypi / nuget）、`identifier`、`version`、`transport.type`（一般 `stdio`）、`packageArguments` |

`mcpb/manifest.json` 必须字段：

| 字段 | 内容 |
|---|---|
| `manifest_version` | bundle 规范版本 |
| `server.entry_point` | 入口文件或命令 |
| `mcp_config.command` / `args` | 客户端启动命令 |
| `mcp_config.platform_overrides` | 平台差异（Windows `.cmd`、路径分隔符） |
| `tools_generated` | 生成的工具清单来源标记 |

## 4. 日志

| 传输 | 允许 | 禁止 |
|---|---|---|
| stdio | `console.error` / `logging.StreamHandler(sys.stderr)` | **任何 stdout 写入**（`console.log`、`print`、`fmt.Println`、库默认 logger） |
| Streamable HTTP | stderr / 结构化日志到文件或采集端 | 把日志写进响应 body |

- 原文硬规则：stdio servers should NOT log to stdout；one `console.log` corrupts the JSON-RPC stream。
- 日志级别：`error`（需要人介入）/ `warn`（可自愈）/ `info`（生命周期）/ `debug`（排查，默认关）。
- 不记录密钥、token、完整请求体；HTTP 侧用请求级 trace id 关联日志与响应。
- 报错归口：服务端记完整异常与堆栈，给客户端只给「状态码 + 恢复动作」。

```python
import logging, sys
logging.basicConfig(level=logging.INFO, stream=sys.stderr,
                    format="%(asctime)s %(levelname)s %(name)s %(message)s")
log = logging.getLogger("example_mcp")
```

## 5. 测试三层

| 层 | 目的 | 做法 | 何时跑 |
|---|---|---|---|
| 1. 单元（unit） | 纯函数正确性 | 把 `render()` / `formatUser()` / `httpErrorMessage()` / `clip()` 抽出来直接测 | 每次提交 |
| 2. 协议级 | 契约不漂移 | 以真实 client 启动服务器（stdio），`listTools` 断言工具名集合，调一次只读工具，**并断言一次非法输入被拒** | 每次提交 / CI |
| 3. 端到端 | 人看契约是否自解释 | Inspector 手工探索：`npx @modelcontextprotocol/inspector node dist/index.js` | 发布前 |

```typescript
// 服务器仓库中的 scripts/smoke.ts —— npm run build && npm run smoke
import { strict as assert } from "node:assert";
import { Client } from "@modelcontextprotocol/client";
import { getDefaultEnvironment, StdioClientTransport } from "@modelcontextprotocol/client/stdio";

const client = new Client({ name: "smoke-test", version: "1.0.0" });
await client.connect(new StdioClientTransport({
  command: "node", args: ["dist/index.js"],
  env: { ...getDefaultEnvironment(), EXAMPLE_API_KEY: process.env.EXAMPLE_API_KEY ?? "" }  // 只给安全默认环境
}));

const { tools } = await client.listTools();
assert.deepEqual(tools.map(t => t.name).sort(), ["example_get_user", "example_search_users"]);  // 契约不漂移
assert.ok(tools.every(t => t.description && t.description.length > 60), "every tool needs a real description");

const search = await client.callTool({ name: "example_search_users",
  arguments: { query: "john", limit: 5, response_format: "json" } });
assert.ok(!search.isError, `search failed: ${JSON.stringify(search.content)}`);

// schema 结构错 → 协议错误 -32602（客户端直接拒绝），不是 isError 结果
await assert.rejects(
  () => client.callTool({ name: "example_search_users", arguments: { query: "j" } }),
  (err: any) => err?.code === -32602, "a one-character query must be rejected with -32602"
);

await client.close();
```

协议级测试的三条判据：① `tools/list` 的名字 / 必填参数集合与上一版对比无意外变化；② **结构错得 `-32602`**（类型 / 长度 / 未知参数被 SDK 在 handler 之前拦下）；③ **业务错得 `isError: true`**（handler 自己返回，模型可见）。两者都不许静默通过，也不许抛裸异常。若 SDK 提供 in-memory transport 用于同进程测试，优先用它（更快）；其导入路径随 SDK 版本变化，**以官方 SDK 版本为准**，并在 CI 里以 stdio 版作为兜底。客户端侧的 `initialize()` 属 2025 世代 API（2026-07-28 规范已删除握手），高层 client 可能仍保留兼容调用，以版本为准。

Python 侧等价物：用 `mcp.client.stdio` 起子进程 client，断言逻辑同上；单独给 `_render_markdown` / `_handle_api_error` 写 pytest 用例。

## 6. CI

```bash
# TypeScript
npm ci && npm run build && npx tsc --noEmit && npm run lint && npm run smoke

# Python
pip install -e ".[dev]" && python -m py_compile src/example_mcp/*.py && ruff check . && pytest -q && python scripts/smoke.py
```

- `build` 零错误后再谈完成；`tsc --noEmit` / `ruff` 必须绿。
- 维护 v1 项目：`npx @modelcontextprotocol/codemod@latest v1-to-v2 .` → `grep -rn '@mcp-codemod-error' .` 找未自动改写点 → `npx tsc --noEmit`。
- 10 题评测作为**发布前能力回归**，报告归档为 CI artifact；分数下降即阻断发布。
- 分发元数据校验进 CI：`server.json` / `mcpb/manifest.json` 的版本号必须与 `package.json` 一致。

## 7. 安全清单

| 风险 | 规则 | 判据 |
|---|---|---|
| 路径穿越 | 文件路径参数一律 `realpath` 归一后校验根目录白名单，拒绝 `..` | 传 `../../etc/passwd` 必须失败且不泄漏路径 |
| 命令注入 | 禁止把参数拼进 shell 字符串；用参数数组或子命令白名单 | `grep -rn "exec(\|execSync(\|shell=True" src` 逐个复核 |
| 参数尺寸 / 范围 | `limit` 上限、字符串 `max_length`、数组 `max_items` | 传 `limit=100000` 必须被 schema 拒绝 |
| DNS rebinding | 本地 HTTP 绑 `127.0.0.1` 并校验 `Origin`/`Host`；绑 `0.0.0.0` 必须显式给 `allowedHosts` | 带伪造 `Host` 的请求必须被拒 |
| 鉴权 | OAuth 2.1；只接受「明确签发给本服务器」的 token（比对 audience）；无过期时间的 token 直接拒 | 用别的服务的 token 必须 401 |
| 错误信息 | 不暴露内部错误；服务端记日志、对客户端给安全措辞 | 触发 500 时响应里无堆栈、无上游 body |
| 注解滥用 | `readOnlyHint` 等只是 **hints**，"Clients should not make security-critical decisions based solely on annotations" | 只读工具也必须做输入校验 |
| Schema 校验 | 所有输入过 Pydantic / Zod，绝不手写校验 | handler 内无手写 `if not isinstance(...)` 校验 |

补充：本机 HTTP 服务默认不监听公网；CORS 白名单显式列举；请求体大小上限；超时（客户端取消 + 服务端总超时双保险）。

## 8. 工具面收敛

| 阈值 | 症状 | 动作 |
|---|---|---|
| > 30 tools | 模型选错率上升，`name+description` 已吃掉可观 token | 引入命名空间 / toolset 分组，把不常用工具移出默认集合 |
| 接近 100 tools | 逼近客户端上限（VS Code 实测 128-tool limit） | 必须提供过滤（`--namespace`）、代理模式或按需加载 |
| > 128 tools | 部分客户端直接截断工具列表，后面的工具等于不存在 | 拆服务器或强制 toolset |

**四种收敛手段**：

| 手段 | 形态 | 代价 |
|---|---|---|
| 命名空间过滤 | `--namespace <ns>` 只注册某组工具 | 需在文档里说明有哪些 ns |
| 代理模式 | `--mode namespace`：一个代理工具 + 内部路由 | 模型多一次间接调用，schema 约束弱化 |
| 单工具路由 | `--mode single`：一个通用入口按参数路由 | 仅用于兜底，不可作为主设计 |
| 按需 feature group / toolset | 启动参数或运行时开关加载工具组（github-mcp-server 的 toolsets 思路） | 需明确默认集合与文档 |

成本可度量口径：用目标模型的 tokenizer 统计每个工具 `name + description` 的 token 数（microsoft/mcp 用 GPT-4o 的 `o200k_base`），区分「仅名字 + 描述」与「含 inputSchema 的完整启动成本」两种统计。工具面越大、description 越长，模型在开始干活前烧掉的预算越多——这是「少而准」的量化依据。

## 9. 发布前工程门

- [ ] `npm run build` / `python -m py_compile` 零错误
- [ ] `tsc --noEmit` / `ruff` / `pytest` 全绿
- [ ] smoke 脚本通过，且包含「非法输入被拒」断言
- [ ] stdio 服务器 `grep -rn "console\.log\|print(" src` 无命中
- [ ] 三处版本号一致（包 / `McpServer` / `server.json`）
- [ ] `engines` / `requires-python` 已写
- [ ] 密钥零硬编码，启动校验缺失变量
- [ ] 安全检查表逐项过
- [ ] 10 题结果门已跑，报告归档
