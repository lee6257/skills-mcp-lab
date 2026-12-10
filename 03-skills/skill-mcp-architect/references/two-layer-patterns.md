# 三种组合的落地骨架

先看速查表，再读对应那一节。每种组合给四样东西：**何时用 / 最小骨架 / 调用示意 / 常见坑**。

| 组合 | 一句话 | 主文件该写什么 | 何时升级到下一档 |
|---|---|---|---|
| A skill-only | 纯知识、流程、判断 | 判定表 + 顺序 + 验收 | 出现「每次都得现算/现取」的步骤 |
| B mcp-only | 能力与数据，无固定流程 | 工具面 + 契约 + 评测 | 出现「必须先 A 再 B，且 B 依赖 A 的结果」 |
| C skill + mcp | 有判定，也有副作用/实时数据 | skill 写编排，MCP 写原子工具 | 工具数逼近 20 个时做命名空间收敛 |

## 组合 A：skill-only

**何时用**：内容全部可写成文本；不需要凭据；执行动作由宿主已有工具（读写文件、跑命令、搜索）完成；失败可被读者当场纠正。

**最小骨架**：

```
skill-name/
├── SKILL.md              # 唯一入口：何时用 / 判定 / 顺序 / 验证 / 红旗
├── references/           # 只在某个分支才需要的细节（长表、字段说明、案例）
│   └── detail.md
├── scripts/              # 确定性步骤（校验、生成），零依赖、非 0 退出
│   └── check.mjs
└── assets/               # 可复制的模板
    └── template.md
```

**调用示意**：

```
用户原话 → 宿主按 description 匹配 → 加载 SKILL.md
   → 读判定表选分支 → 需要细节时读 references/detail.md
   → 跑 scripts/check.mjs 验证 → 按输出格式交付
```

**常见坑**：

| 坑 | 症状 | 修法 |
|---|---|---|
| 写成教程 | 只有背景与概念，读完了不知道该做什么 | 换成「判定表 + 步骤 + 每步验证点」 |
| references 没被引用 | 拆分后 agent 从不打开外置文件 | 在分支处写「需要 X 时读 references/y.md」 |
| 正文膨胀 | 主文件 >300 行，加载即烧上下文 | 长表外置，主文件只留判定与索引 |
| 假装能执行 | 正文写「运行部署脚本」但没给脚本 | 给 commands 与预期输出，或改成 MCP |

## 组合 B：mcp-only

**何时用**：价值在「拿得到、改得动」；调用顺序由模型临场决定，没有稳定流程；多客户端共用；上游数据会变。

**最小骨架**：

```
service-mcp-server/
├── src/
│   ├── server.ts         # 注册工具、错误边界、启动日志走 stderr
│   └── tools/            # 一个动作一个文件：search.ts / get.ts / create.ts
├── tests/
│   ├── unit/             # 纯函数：参数校验、格式化
│   └── evals/evaluation.py  # 10 题结果门（只读、幂等、可字符串比较）
├── README.md             # 安装、配置、工具清单、鉴权
└── package.json          # bin / engines / 依赖版本
```

**调用示意（工具面契约，必写项）**：

```
search_items(query: str, limit: int = 20, offset: int = 0)
  → { items: [...], total, count, has_more, next_offset? }   # 分页四件套
  → 错误文本：「timeout 是上游 30s 超时，可把 limit 降到 10 再试」
```

**常见坑**：

| 坑 | 症状 | 修法 |
|---|---|---|
| REST 镜像 | 一个端点一个工具，工具面 40 个 | 按动作收敛到 6–8 个，参数合并 |
| stdout 污染 | stdio 服务器用 `console.log`/`print` 打日志 | 日志一律 stderr |
| 无上限列表 | `list()` 无 `limit` 或 `limit` 无上限 | `limit` 上限 100，默认 20，返回 `has_more` |
| 全量直出 | 一次调用返回全部原始数据 | 摘要 + 分页；超长日志永不直出 |
| 错误裸奔 | 抛堆栈或上游原始 body | 只给「发生了什么 + 怎么恢复 + 建议参数」 |

## 组合 C：skill + mcp（两层）

**何时用**：既有判定（什么情况做、什么顺序、做到哪算完），又有副作用/实时数据/鉴权。**大多数「团队级能力」落在这里。**

**最小骨架**：

```
skills/
├── ops-incident/                 # 编排层
│   ├── SKILL.md                  # 何时用 / 判定树 / 顺序 / 每步 gate / 红旗
│   └── references/contract.md    # 工具名与错误契约（不写实现、不写 URL）
└── mcp-servers/
    └── ops-mcp/                  # 能力层
        ├── src/server.ts
        └── tests/evals/evaluation.py
```

**契约面（写进 skill 的表，MCP 必须满足）**：

| 项 | skill 里怎么写 | MCP 的义务 |
|---|---|---|
| 工具名 | 只写 `ops_logs_query` 这类名字 | 名字稳定、服务前缀、动词开头 |
| 入参 | 写「时间范围必填，服务名可选」 | schema 里给 enum / pattern / 默认值 |
| 成功信号 | 「返回含 `has_more: true` 就继续翻页」 | 分页四件套字段名固定 |
| 失败分叉 | 「recoverable 则重试一次；permission 则停下找人」 | 错误文本带类别与恢复建议 |
| 缺失行为 | 「未连接 ops MCP → 停下并报前置条件」 | 不依赖 skill 存在 |

**调用示意**：

```
用户：线上 5xx 飙了，看看是不是支付服务
  skill 读判定树 → 前置条件检查（ops MCP 已连接）
  → ops_logs_query(service="payment", minutes=15)      # MCP 取数
  → 判定：错误率 >2% → ops_instance_status(...)        # 每一步都有 gate
  → 触发回滚前：要求人工确认（skill 的 gate）
  → ops_rollback(service, release, confirm=true)       # 不可回滚动作在 MCP 层幂等
  → 按输出格式交付：根因、证据、已执行动作、待人工决策项
```

**常见坑**：

| 坑 | 症状 | 修法 |
|---|---|---|
| 知识两处写 | skill 与 MCP 里各有一份字段说明 | 字段只在 MCP schema；skill 只写「怎么判读」 |
| skill 硬编地址 | 正文出现 URL、启动命令、token | 只写 MCP 名字与工具名 |
| 静默降级 | MCP 没连上，agent 自己编数据 | skill 写死「缺失即停」，并列为红旗 |
| 版本漂移 | MCP 改了参数，skill 没跟 | 契约表里加一行「参数变更须同步 references/contract.md」 |
| 错层调试 | 出问题不知道是编排错还是工具错 | 先单独调一次 MCP 工具，再单独跑 skill 的判定分支 |
