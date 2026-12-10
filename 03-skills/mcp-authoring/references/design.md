# 设计决策：primitive、传输、服务器边界

本文件回答三个「动手前必须定下来」的问题：一个能力以什么形态进服务器、用什么传输、装进一个还是多个服务器。三条都定错，后面的工具契约与实现再精细也无法补救。

## 1. 三种 primitive 的判定树

```
一个能力该不该进 MCP 服务器？以什么形态进？
├─ 有副作用（写 / 删 / 发消息 / 触发构建）？ ─────────────────► Tool
├─ 需模型自主决策「该不该调、用什么参数」？ ───────────────────► Tool
├─ 参数空间复杂（多字段、互斥、需校验 / 业务逻辑 / 组合）？ ───► Tool
├─ 只是让客户端把一段上下文附件式读进会话
│  （静态或半静态、URI 可寻址、无参数计算）？ ─────────────────► Resource
├─ 由「人」按名字一键触发、本质是提示词模板？ ─────────────────► Prompt
└─ 以上都不是（人类看的文档、构建脚本、CI 配置、README） ─────► 不进服务器
```

| 维度 | Tool | Resource | Prompt |
|---|---|---|---|
| 触发者 | 模型（tool_choice 循环内） | 客户端应用（用户点选 / 自动附加） | 用户（斜杠命令式） |
| 副作用 | 允许，用 annotations 标注 | 必须只读 | 无副作用 |
| 参数 | JSON Schema 全约束 | URI template 变量，必须简单 | `argsSchema`，可自动补全 |
| 返回 | `content[]` + 可选 `structuredContent` | `contents[]`（按 `mimeType`） | `messages[]` |
| 错误通道 | `isError: true` 的 tool result，**模型可见** | 只能抛 `ProtocolError` / `ResourceNotFoundError` | 只能抛 `ProtocolError` |

判定依据（原文）：Resources expose read-only data at a URI that the client application reads and attaches as context；Prompts are message templates a user invokes by name；Tools are for anything the model should call, including operations with side effects。Python 指南同义：Resource 用于 simple parameters（URI templates），Tool 用于 complex operations with validation and business logic。

注：Tool 的错误通道也有边界——JSON Schema 结构错由 SDK 拦成协议错误 `-32602`，`isError: true` 只承载 handler 内的业务错误（`02-analysis/notes/04-mcp-ecosystem.md` F 节 F7）。

### 1.1 常见误用

| 误用 | 为什么错 | 正确做法 |
|---|---|---|
| 把 20 个 REST 端点一比一包成 20 个 Tool | 工具面膨胀，模型要在 20 个近义工具里猜；描述长度线性烧 token | 按「任务原子性」重组：`example_search_users` 一个工具吃掉 search/list/filter 三个端点 |
| 把需要计算 / 过滤 / 聚合的东西做成 Resource | Resource 不参与模型决策循环，模型不会主动去读它 | 做成 Tool，或在 Resource 内容里预计算后只读返回 |
| 把工作流写死成 Prompt | 编排决策被固化，模型无法按中间结果改道 | Prompt 只给「起始指令模板」，编排交给模型 + Tool |
| 把「模型应主动去查的东西」做成 Resource | 同上：客户端不点它，模型永远看不到 | Tool |
| 把人类文档 / CHANGELOG 塞进 Resource | 占工具面、占浏览列表，模型不读 | 不进服务器 |
| 用 Tool 做纯展示（返回固定说明文字） | 白占一个工具位与 token 预算 | 写进服务器 README 或 Resource |

### 1.2 三条推论

1. Resource 不参与模型决策循环——**不要指望用 Resource 表达「模型应主动去查的东西」**，那必须做成 Tool。
2. Resource 的 URI 变量一旦变成文件路径，必须 `realpath` 后校验根目录白名单（见 §4）。
3. Resource / Prompt 回调没有 `isError` 通道，错误不能像 Tool 那样当可读文本返回；只能抛 protocol error，由客户端应用处理。

## 2. 传输决策：stdio vs Streamable HTTP

| 判据 | stdio | Streamable HTTP |
|---|---|---|
| 部署位置 | 本地（宿主拉起的子进程） | 远程（云服务 / 内网服务） |
| 客户端数 | 单用户、单会话 | 多客户端并发 |
| 复杂度 | 低（无网络配置、无鉴权） | 中（Host/Origin 校验、OAuth、会话策略） |
| 实时推送 | 无 | 有（server→client **通知**：进度、`list_changed`；服务端发起的**请求**如采样已被 2026-07-28 删除） |
| 状态 | 允许进程内状态 | 应当无状态（每请求新实例） |
| 鉴权 | 通常无（靠本地进程权限） | 必须（OAuth 2.1 bearer token） |

**五问判定**（任一命中即 Streamable HTTP）：

1. 需部署给别人用 / 团队共享？
2. 需多客户端会话？
3. 需 server→client 通知（`list_changed`、进度、订阅）？
4. 需水平扩容（多副本、无粘性会话）？
5. 鉴权必须在传输层完成？

**SSE 的定位**：原文 "Avoid SSE (deprecated in favor of streamable HTTP)"。**新服务器永不选 SSE**；只在维护既有 SSE 服务器时保留并规划迁移。工具链里仍能看到 SSE（评测脚本的 `-t sse`、连接库的 `MCPConnectionSSE`），那是兼容旧服务器的评测能力，**不代表可选架构**。

**协议世代（2026-07-28）**：新版规范**删除了 `initialize` / `notifications/initialized` 握手**，改成无状态——每请求自带 `_meta.io.modelcontextprotocol/{protocolVersion, clientCapabilities}`（缺失 → `-32602` + HTTP 400）；服务端**不再发起** JSON-RPC 请求（采样、elicitation 那类走不通）。因此「靠连接隐式维持会话」的设计在这里直接不成立：跨请求状态 **MUST** 用显式标识符引用（创建型工具返回 `basket_id`，后续工具把它当参数收）。技能包里凡出现 `initialize` 的片段都是 2025-06-18 / 2025-11-25 世代写法，SDK 兼容层可能仍接受，但别写进新设计（`02-analysis/notes/04-mcp-ecosystem.md` A.6 / A.7 / F13）。

**无状态优先 + factory 模式**：远程服务器用 stateless JSON 而非有状态会话 + 流式响应（更易扩容与维护）。落地形式是 factory——每个 HTTP 请求调用一次 `createServer()`：

```typescript
// 反例：module scope 复用同一实例 → 并发请求报 -32603 Internal server error
// const server = createServer();
const handler = createMcpHandler(createServer);   // 每请求新建，无共享状态
```

```python
# Python 侧等价物：工厂函数返回新建的 MCPServer 实例（官方 mcp 2.x）
def create_server() -> MCPServer:
    mcp = MCPServer("example_mcp")
    @mcp.tool(name="example_search_users")
    async def example_search_users(...): ...
    return mcp
```

## 3. 单服务器 vs 多服务器的边界

**拆分轴（按优先级）**：

| 优先级 | 轴 | 判定 |
|---:|---|---|
| 1 | 认证域 / 授权域 | token 的 audience、scope 不同必须拆；服务器只接受签发给自己的 token |
| 2 | 上游 API 边界 | 一个上游服务 = 一个服务器（`github-mcp-server`、`slack-mcp-server` 的命名本身就是这个约定） |
| 3 | 安装粒度 | 用户会一起安装就放一起；会单独装就拆 |
| 4 | 工具面规模 | 见下表 |

**工具面规模的生产实证**：Azure MCP Server 有 100+ tools，为此提供三种收敛模式——`--namespace` 过滤、`--mode namespace` 代理、`--mode single` 单工具路由；其 `AGENTS.md` 直言动因之一是 VS Code 的 "128-tool limit"。工具数逼近几十个时，先想「是否需命名空间收敛」，而不是继续堆 Tool。

**工具面成本可度量**：`ToolCountMeasurement.cs` 会实例化整个服务器、统计命令数，并用 GPT-4o tokenizer（`o200k_base`）测量 "name + description" 的精确 token 数，且区分 `--count-tools`（仅名字 + 描述）与 `--mcp-startup`（含每工具 inputSchema 的完整成本）。结论：description 冗长 × 工具众多 = 模型还没开始干活就烧掉预算，这是「少而准」的量化依据。

| 信号 | 动作 |
|---|---|
| 单个服务器工具数 > 30 | 先做命名空间 / toolset 分组，再考虑继续加 |
| 单个服务器工具数接近 100 | 必须提供过滤或按需加载机制，否则逼近客户端上限 |
| 两个能力需要不同 scope 的 token | 拆成两个服务器，不要在一个服务器里做两套鉴权分支 |
| 两个能力来自不同上游 API | 拆，命名跟随上游服务名 |
| 一组工具永远一起用、且共享同一个 token | 合 |

## 4. Resource URI 安全

Resource 的 URI 变量一旦映射到文件系统，它就是**用户可控的路径输入**。原文要求：If a template variable becomes a filesystem path, resolve it with `realpath` and reject anything outside your root before reading。

固定顺序（不可调换）：

1. URL-decode 得到原始路径片段。
2. 拒绝含 `..`、绝对路径、盘符、UNC 前缀的输入。
3. 拼到根目录下，再 `realpath`（解析符号链接）。
4. 校验 realpath 结果仍以白名单根目录 realpath 为前缀（用路径分隔符边界比较，禁止字符串 `startsWith` 误判）。
5. 只读打开；失败统一返回「不存在 / 不允许」，不透露真实路径。

```python
from pathlib import Path

ROOT = Path("/srv/data").resolve()

def safe_path(uri_path: str) -> Path:
    if Path(uri_path).is_absolute() or ".." in Path(uri_path).parts:
        raise ValueError("invalid path")             # 先拒绝，再解析
    p = (ROOT / uri_path).resolve()                  # realpath：解析符号链接
    if p != ROOT and ROOT not in p.parents:          # 用父链比较，不用字符串前缀
        raise ValueError("invalid path")
    return p
```

```typescript
import { realpathSync } from "node:fs";
import { isAbsolute, join, relative } from "node:path";

const ROOT = realpathSync("/srv/data");
function safePath(p: string): string {
  if (isAbsolute(p) || p.split(/[\\/]/).includes("..")) throw new Error("invalid path");
  const resolved = realpathSync(join(ROOT, p));      // realpath：解析符号链接
  const rel = relative(ROOT, resolved);
  if (rel === "" || rel.startsWith("..") || isAbsolute(rel)) throw new Error("invalid path");
  return resolved;
}
```

Resource 的其余硬规则：只读；`mimeType` 必须准确（`application/json` / `text/markdown` / `text/plain`）；不返回绝对路径、不返回宿主机信息；404 用 `ResourceNotFoundError`，不泄漏目录结构。文件级扫描、批量统计、按内容过滤一律做成 Tool。

## 5. Prompt 与工作流的边界

| 判定 | Prompt 可以做 | Prompt 不可以做 |
|---|---|---|
| 内容 | 一段可复用的起始指令模板 + 少量参数（`argsSchema`） | 完整的条件分支流程 |
| 参数 | 少量、可自动补全、无业务校验 | 需要 schema 校验与业务规则的多字段输入 |
| 决策 | 让模型阅读后自行编排 | 把「先调 A 再调 B，失败则 C」写死 |
| 副作用 | 无 | 任何写操作 |
| 失败处理 | 不存在（无 `isError` 通道） | 依赖错误恢复逻辑 |

固定判定：**需要「按中间结果改道」= 工作流，交给模型 + Tools；需要「人一键触发一段固定指令」= Prompt。**

Prompt 的四个合格例子：代码评审开场（参数：文件路径 + 关注点）、事故复盘模板（参数：事故 ID）、迁移方案起草（参数：源 / 目标栈）、周报汇总（参数：时间窗）。

Prompt 的三个不合格例子：把 10 步部署流程做成一个 Prompt 并期望模型严格按序执行；把「先查用户再查订单再算总额」做成 Prompt；Prompt 里带写操作指令（`argsSchema` 无法表达确认语义）。

## 6. 决策检查点

| 问题 | 答错的表现 |
|---|---|
| 这个能力有副作用吗？ | 有副作用却做成 Resource → 只读契约被违反 |
| 模型会主动决定调它吗？ | 会，却做成 Resource / Prompt → 永远不被调用 |
| 参数需要校验与业务逻辑吗？ | 需要，却做成 Prompt → 校验丢失 |
| 别人也要用吗？ | 要，却选了 stdio → 无法共享，只能让对方装 Node 环境 |
| 两个能力的 token audience 相同吗？ | 不同却塞进一个服务器 → 鉴权必须放宽 |
| 工具总数超过 30 了吗？ | 超了却没命名空间 / toolset → token 预算与选错率同时恶化 |
