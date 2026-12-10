# Python MCP 服务器骨架（官方 SDK `mcp` 2.x：`MCPServer` + pydantic v2）

目标：复制即可跑通的最小完整实现。包含 pydantic 参数模型、docstring 转 description、分页、响应尺寸裁剪（工程建议，非规范）、双格式返回、错误恢复、只读 Resource、Prompt、双 transport。

**版本敏感，装之前先 `pip show mcp` 确认。** 本骨架走官方 SDK 路线：`pip install "mcp>=2,<3"` → `from mcp.server import MCPServer`（类定义在 `mcp.server.mcpserver`）。`mcp` 2.x 里 `mcp/server/fastmcp.py` 只是抛 `ModuleNotFoundError` 的墓碑文件。若要用 `FastMCP` 这个名字，那是**另一个 PyPI 包**：`pip install fastmcp` → `from fastmcp import FastMCP`（Apache-2.0、Python ≥3.11），与官方 `MCPServer` 不可混用。**另一个坑**：`Context` 不在 `mcp.server` 的 `__all__` 里（那里只有 `ServerRequestContext`），要写 `from mcp.server.mcpserver import Context`。

带「以官方 SDK 版本为准」标记的位置，安装后先核对签名。

## 1. pyproject.toml

```toml
[project]
name = "example_mcp"
version = "1.0.0"
description = "MCP server for Example Service"
requires-python = ">=3.10"
dependencies = ["mcp>=2,<3", "pydantic>=2.7,<3", "httpx>=0.27"]

[project.scripts]
example-mcp-server = "example_mcp.server:main"

[build-system]
requires = ["hatchling"]
build-backend = "hatchling.build"
```

服务器名用 `{service}_mcp`（不带版本号）；入口用 `[project.scripts]` → `uvx example-mcp-server` / `pipx run` 都能拉起。

## 2. src/example_mcp/server.py

```python
"""MCP Server for Example Service (server name: example_mcp)."""
import json
import logging
import os
import sys
from contextlib import asynccontextmanager
from enum import Enum
from typing import Any, Dict, List

import httpx
from mcp.server import MCPServer                     # 官方文档明确：没有 from mcp import MCPServer
from mcp.server.mcpserver import Context             # Context 在 mcpserver 子包导出，不在 mcp.server
from pydantic import BaseModel, ConfigDict, Field

# ---------- 日志只能走 stderr（stdout 是 stdio 的协议通道）----------
logging.basicConfig(level=logging.INFO, stream=sys.stderr,
                    format="%(asctime)s %(levelname)s %(name)s %(message)s")
log = logging.getLogger("example_mcp")

# ---------- 配置：密钥只从环境变量来，启动即校验 ----------
API_BASE_URL = os.environ.get("API_BASE_URL", "https://api.example.com/v1")
API_KEY = os.environ.get("EXAMPLE_API_KEY")
CHARACTER_LIMIT = 25_000                                # 工程建议的默认值，非规范（见 references/tool-contract.md §6）
if not API_KEY:
    print("EXAMPLE_API_KEY environment variable is required", file=sys.stderr)
    sys.exit(1)


class ResponseFormat(str, Enum):
    MARKDOWN = "markdown"
    JSON = "json"


# ---------- 输入模型：所有约束都在这里，handler 内不再手写校验 ----------
class UserSearchInput(BaseModel):
    """Search parameters for example_search_users."""
    model_config = ConfigDict(str_strip_whitespace=True, validate_assignment=True, extra="forbid")
    query: str = Field(..., description="Search string to match names/emails, e.g. 'john'",
                       min_length=2, max_length=200)
    limit: int = Field(default=20, description="Maximum results to return", ge=1, le=100)
    offset: int = Field(default=0, description="Number of results to skip for pagination", ge=0)
    response_format: ResponseFormat = Field(default=ResponseFormat.MARKDOWN,
                                            description="'markdown' for humans, 'json' for programs")


# ---------- 唯一的上游出口：鉴权 / 超时 / 错误集中在一处 ----------
class ApiError(Exception):
    def __init__(self, status: int) -> None:
        self.status = status
        super().__init__(f"HTTP {status}")


async def _get(endpoint: str, params: Dict[str, Any]) -> Dict[str, Any]:
    async with httpx.AsyncClient(timeout=30.0) as client:
        r = await client.get(f"{API_BASE_URL}/{endpoint}",
                             params=params, headers={"Authorization": f"Bearer {API_KEY}"})
        if r.status_code >= 400:
            raise ApiError(r.status_code)
        return r.json()


def _recoverable_error(e: Exception) -> str:
    """把异常翻译成'可恢复'的文本：发生了什么 + 怎么恢复。绝不外抛堆栈。"""
    if isinstance(e, ApiError):
        return {401: "Error: API key rejected. Check EXAMPLE_API_KEY.",
                403: "Error: Permission denied for this resource.",
                404: "Error: Not found. Check the ID; example_search_users returns valid user IDs.",
                429: "Error: Rate limit exceeded. Wait a minute before retrying."}.get(
                    e.status, f"Error: The Example API returned HTTP {e.status}.")
    if isinstance(e, httpx.TimeoutException):
        return "Error: Request timed out. Narrow the query and retry."
    return f"Error: Unexpected error ({type(e).__name__}). Retry with a shorter query."


def _to_page(users: List[Dict[str, Any]], total: int, offset: int,
             truncated: bool = False) -> Dict[str, Any]:
    has_more = truncated or total > offset + len(users)
    page: Dict[str, Any] = {"total": total, "count": len(users), "offset": offset,
                            "users": users, "has_more": has_more}
    if truncated:
        page["truncated"] = True                           # 显式截断信号：不给就是静默截断
    if has_more:
        page["next_offset"] = offset + len(users)          # has_more=False 时省略，不给 null；裁剪后指向第一个被排除项
    return page


def _render_markdown(page: Dict[str, Any], query: str) -> str:
    if not page["users"]:
        return f"No users match '{query}'. Try a shorter or different query."
    lines = [f"# Users matching '{query}'", f"Showing {page['count']} of {page['total']}.", ""]
    for u in page["users"]:
        lines += [f"## {u['name']} ({u['id']})", f"- Email: {u['email']}"]
        if u.get("team"):
            lines.append(f"- Team: {u['team']}")
        lines.append("")
    if "next_offset" in page:
        lines.append(f"More results: call again with offset={page['next_offset']}.")
    return "\n".join(lines)


def _clip(users: List[Dict[str, Any]], total: int, offset: int,
          render) -> tuple[List[Dict[str, Any]], str]:
    """做法①（mcp-builder 建议）：条目级裁剪 + 显式 truncated 信号 + next_offset 续读。

    超阈值就对半收缩条目并重算分页，绝不静默截一半。另一种生产做法是
    max_length + start_index 的字符级续读（awslabs），见 references/tool-contract.md §6。
    """
    kept = len(users)
    while len(users) > 1:
        text = render(_to_page(users, total, offset, truncated=len(users) < kept))
        if len(text) <= CHARACTER_LIMIT:
            return users, text
        users = users[: max(1, len(users) // 2)]
    return users, render(_to_page(users, total, offset, truncated=len(users) < kept))


# ---------- 服务器（长连接资源用 lifespan 管理，别每次调用重建）----------
@asynccontextmanager
async def app_lifespan(server: MCPServer):
    log.info("example_mcp starting")
    yield {"started": True}
    log.info("example_mcp stopped")


mcp = MCPServer("example_mcp", lifespan=app_lifespan)      # lifespan 参数以官方 SDK 版本为准


@mcp.tool(name="example_search_users",
          annotations={"title": "Search Users", "readOnlyHint": True, "destructiveHint": False,
                       "idempotentHint": True, "openWorldHint": True})
async def example_search_users(params: UserSearchInput, ctx: Context) -> str:
    """Search Example users by name or email.

    Returns one page of matches plus pagination metadata (total, count, offset, has_more,
    next_offset). When more matches exist the result gives next_offset — call again with that
    offset. Use example_get_user instead when you already have a user ID.

    Examples:
        - "Find people on the marketing team" -> query="marketing"

    On empty results, retry with a shorter or different query.
    """
    try:
        await ctx.report_progress(0.1, "querying upstream")   # 长任务给客户端进度
        data = await _get("users/search",
                          {"q": params.query, "limit": params.limit, "offset": params.offset})
        users: List[Dict[str, Any]] = data.get("users", [])[: params.limit]   # 总是尊重 limit
        total = int(data.get("total", 0))

        def render(page: Dict[str, Any]) -> str:                            # 双通道只改渲染
            if params.response_format is ResponseFormat.JSON:
                return json.dumps(page, indent=2, ensure_ascii=False)
            return _render_markdown(page, params.query)

        users, text = _clip(users, total, params.offset, render)             # 做法①：条目级裁剪 + truncated 信号
        return text
    except Exception as e:                                                  # 工具错误 = 可读文本
        log.warning("search failed: %s", type(e).__name__)                   # 细节只进 stderr
        return _recoverable_error(e)


@mcp.tool(name="example_get_user",
          annotations={"title": "Get User", "readOnlyHint": True, "destructiveHint": False,
                       "idempotentHint": True, "openWorldHint": True})
async def example_get_user(user_id: str, ctx: Context) -> str:
    """Get one Example user by ID as JSON.

    Use example_search_users to find valid user IDs. Returns the full user record.
    """
    try:
        user = await _get(f"users/{user_id}", {})
        return json.dumps(user, indent=2, ensure_ascii=False)
    except Exception as e:
        return _recoverable_error(e)


# ---------- 只读、URI 可寻址 → Resource ----------
@mcp.resource("example://users/{user_id}", mime_type="application/json",
              description="Read one user record as JSON by user ID.")
async def user_resource(user_id: str) -> str:
    data = await _get(f"users/{user_id}", {})
    return json.dumps(data, indent=2, ensure_ascii=False)


# ---------- 人一键触发、无副作用 → Prompt ----------
@mcp.prompt(name="review_user_access", description="Draft an access review for one Example user.")
def review_user_access(user_id: str) -> str:
    return (f"Review the access of Example user {user_id}. "
            "Call example_get_user first, then list active roles and flag any role granted "
            "in the last 30 days. Return a table with role, granted date and risk.")


def main() -> None:
    transport = os.environ.get("TRANSPORT", "stdio")
    if transport == "http":
        mcp.run(transport="streamable_http", host="127.0.0.1",
                port=int(os.environ.get("PORT", "8000")))     # 参数名以官方 SDK 版本为准
    else:
        mcp.run()                                             # 默认 stdio


if __name__ == "__main__":
    main()
```

## 3. 服务器仓库中的 scripts/smoke.py（自建，不属于本技能包）

```python
"""协议级自检：真实 client 拉起服务器，断言契约不漂移且非法输入被拒。"""
import asyncio
import json
import os
import sys

from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client


async def main() -> int:
    params = StdioServerParameters(
        command=sys.executable,
        args=["-m", "example_mcp.server"],
        env={**os.environ, "EXAMPLE_API_KEY": os.environ.get("EXAMPLE_API_KEY", "")},
    )
    async with stdio_client(params) as (read, write):
        async with ClientSession(read, write) as session:
            # 客户端 initialize() 属 2025 世代 API（2026-07-28 规范已删除握手）；SDK 兼容层可能仍保留，以版本为准
            await session.initialize()
            tools = await session.list_tools()
            names = sorted(t.name for t in tools.tools)
            assert names == ["example_get_user", "example_search_users"], names
            # ListToolsResult 必填 tools + ttlMs + cacheScope + resultType（高层 SDK 自动填）
            assert all(len(t.description or "") > 60 for t in tools.tools), "every tool needs a description"

            ok = await session.call_tool("example_search_users",
                                         {"query": "john", "limit": 5, "response_format": "json"})
            assert not ok.isError, ok.content

            # JSON Schema 结构错 → 协议错误 -32602（客户端直接拒绝），不是 isError 结果
            for bad_args in ({"query": "j"}, {"query": "john", "bogus": 1}):
                try:
                    await session.call_tool("example_search_users", bad_args)
                except Exception as e:                                  # McpError，code 应为 -32602
                    assert getattr(e, "code", None) == -32602 or "32602" in str(e), e
                else:
                    raise AssertionError(f"invalid arguments must be rejected: {bad_args}")
    print("smoke ok")
    return 0


if __name__ == "__main__":
    raise SystemExit(asyncio.run(main()))
```

## 4. 使用顺序

1. `pip install -e .` → `python -m py_compile src/example_mcp/server.py` → `python scripts/smoke.py`。
2. 本地探索：`npx @modelcontextprotocol/inspector python -m example_mcp.server`。
3. 远程形态：`TRANSPORT=http PORT=8000 EXAMPLE_API_KEY=... python -m example_mcp.server`。
4. 发布前跑 10 题结果门与检查清单（见 SKILL.md 与 references/evaluation.md）。

## 5. 已知版本敏感点

| 位置 | 风险 | 做法 |
|---|---|---|
| `from mcp.server import MCPServer` | `mcp` 1.x 只有 `from mcp.server.fastmcp import FastMCP`；2.x 里该模块是抛 `ModuleNotFoundError` 的墓碑文件 | 先 `pip show mcp` 确认主版本；2.x 用 `MCPServer`（定义在 `mcp.server.mcpserver`）；要用 `FastMCP` 名字则装 PyPI 独立包 `fastmcp`，不可与官方 `mcp` 混用 |
| `MCPServer(...)` 的 `lifespan=` | 老版本无此参数 | 以官方 SDK 版本为准；没有就退化为 module 级 client |
| `@mcp.tool` / `@mcp.resource` / `@mcp.prompt` 的装饰器参数 | `name` / `annotations` / `mime_type` / `description` 字段名在不同版本有差异 | 以官方 SDK 版本为准 |
| `ctx.report_progress(progress, message)` | 参数顺序可能为 `(progress, total, message)` | 以官方 SDK 版本为准 |
| `mcp.run(transport="streamable_http", ...)` | 关键字名可能为 `transport` + `mount_path`/`port` | 以官方 SDK 版本为准 |
| `session.initialize()`（smoke 里） | 2026-07-28 规范删除了 `initialize` 握手，改为无状态 | 属 2025 世代 API；SDK 兼容层可能仍保留，以版本为准 |
| `model_config = ConfigDict(extra="forbid")` | pydantic v1 写法完全不同 | 必须 pydantic ≥ 2 |
| docstring 转 description | 缩进与空行会被压缩 | 首段必须是「做什么」，参数说明写进 `Field(description=...)` |

