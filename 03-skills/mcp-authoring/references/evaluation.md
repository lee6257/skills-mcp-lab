# 评测与评分：结果门、10 维评分表、一票否决

评测回答一个问题：**只能访问这个 MCP 服务器的零上下文 LLM，能否答对真实且困难的问题**。它不测代码行数、不测工具数量、不测"实现得全不全"。

## 1. 结果门（Gate：先过再谈分）

| 项 | 规格 |
|---|---|
| 题量 | 10 道自建题（`<qa_pair>` × 10） |
| 指标 | `Accuracy = correct / total` |
| 判定方式 | **严格字符串相等**：`int(response_value == expected)`，不做模糊匹配、不做语义判等 |
| 文件格式 | XML：`<evaluation>` 下 10 个 `<qa_pair><question>…</question><answer>…</answer></qa_pair>` |
| 门限 | Accuracy ≥ 0.8 进入评分阶段；< 0.8 先修工具面（description / schema / 分页），不看的分数 |

答案必须**单一、稳定、可字符串比较**。题目里写死格式要求（`Use YYYY/MM/DD.`、`Respond True or False.`、`Answer A, B, C, or D and nothing else.`），否则严格比对必然误判。

```xml
<evaluation>
  <qa_pair>
    <question>Find the project created in Q2 2024 with the highest number of completed tasks. What is the project name?</question>
    <answer>Website Redesign</answer>
  </qa_pair>
</evaluation>
```

运行方式（评测脚本 `scripts/evaluation.py`，来自 mcp-builder 语料：`skills-mcp-lab/01-corpus/skills/anthropics-skills/skills/mcp-builder/scripts/evaluation.py`）：

```bash
# stdio：脚本自己拉起服务器，不要手工先启动
python scripts/evaluation.py -t stdio -c node -a dist/index.js -e EXAMPLE_API_KEY=... evaluation.xml
# http：服务器需先启动
python scripts/evaluation.py -t http -u https://example.com/mcp -H "Authorization: Bearer ..." evaluation.xml
# 报告落盘
python scripts/evaluation.py -t stdio -c node -a dist/index.js -o report.md evaluation.xml
```

## 2. 10 维评分表

打分方式（固定，不留解释空间）：每维度拆成若干**可执行检查项**，逐项判 `✓/✗`；`得分 = 权重 × 通过项数 / 总项数`；`总分 = Σ 得分`（满分 100）。维度得分低于阈值即标记该维度不合格。

| # | 维度 | 权重 | 阈值 | 检查项数 | 检查方法（可直接执行） |
|---:|---|---:|---:|---:|---|
| 1 | 命名与作用域一致性 | 8 | ≥6 | 4 | ① `tools/list` 全量导出后全部满足规范底线（`A-Za-z0-9_-.`、1–128 字符，均 SHOULD 措辞）；② 同一 server 内风格一致（默认 snake_case，不混用驼峰/kebab）；③ 全部动词开头；④ 服务器名符合 `{service}_mcp` / `{service}-mcp-server` 且无版本号 |
| 2 | Description 可发现性 | 20 | ≥14 | 5 | ① 每个工具含「做什么」；② 含「返回什么 + 分页语义」；③ 含「何时改用兄弟工具」；④ 含 1–2 个 example request；⑤ 抽查 3 个工具，只看描述判断该调哪个，出现歧义即 ✗ |
| 3 | 输入契约质量 | 12 | ≥9 | 3 | ① 每字段有 description 且约束在 schema（min/max/enum/pattern）；② 必填最少（可选字段有 default）；③ 传未知参数必须被拒（`strictObject` / `extra=forbid`） |
| 4 | 输出格式与结构化 | 10 | ≥7 | 3 | ① 返回数据的工具有 `response_format`（或等价）enum + 默认；② JSON 分支字段完整、Markdown 分支人类可读；③ `outputSchema` 只出现在恒 JSON 工具上，且每条结果都有 `content`，`structuredContent` 伴随同数据 JSON 文本（SHOULD，SDK 会自动镜像） |
| 5 | Token 经济性 | 12 | ≥8 | 4 | ① 造一条 `limit=100` 调用，最终发出的文本不超自设上限（25000 字符是工程建议的默认值，非规范）；② 超限时**返回条目数下降**或**给出续读参数**（`truncated: true` / `next_offset` / `start_index`），而非静默截断；③ 无 base64 / 无全量日志直出；④ 空结果与溢出路径都给出可执行下一步 |
| 6 | 分页与规模处理 | 8 | ≥6 | 3 | ① 列表工具均有 `limit`(1..100, 默认 20±) + `offset`；② 返回应用层分页字段 `total`+`count`+`has_more`(+`next_offset` when has_more)，且未与协议层 `nextCursor`/`ttlMs`/`cacheScope` 混进同一 schema；③ 连续翻页不重不漏，`next_offset` 指向第一个未返回项 |
| 7 | 错误可恢复性 | 10 | ≥7 | 3 | ① 非法 ID → 文本含恢复动作；② 超长 / 空查询 → 文本指回约束；③ 上游超时 / 429 → 文本给等待或收窄建议；三项均不得含堆栈或内部字段名 |
| 8 | 传输与会话正确性 | 5 | ≥4 | 2 | ① HTTP：factory 每请求新实例，两个并发请求不出现 `-32603`；② stdio：`grep -rn "console.log\|print(" src` 无命中 |
| 9 | 安全 | 10 | ≥8 | 5 | ① 路径参数 realpath + 根白名单；② 无命令注入面；③ 参数尺寸有上限；④ 本地 HTTP 绑 `127.0.0.1` 且校验 `Host`/`Origin`；⑤ 无明文密钥 / 无堆栈外泄（⑤ 命中即本维度 0 分） |
| 10 | 工程化与可测 | 5 | ≥3 | 3 | ① build 零错误；② smoke 脚本存在且验证「非法输入被拒」；③ 依赖版本正确（v2/zod4 或明确 v1）、`bin`/`engines`/README 齐备 |

阈值换算：`阈值 ≈ 0.7 × 权重`（向上取整到整数），即每维度至少要过 70% 的检查项。

## 3. 一票否决（8 条，任一命中 → 不可发布）

1. 明文密钥进代码或日志
2. stdio 服务器写 stdout
3. 路径 / 命令参数未做穿越与注入防护
4. 列表工具无 `limit`，或 `limit` 无上限
5. 无响应尺寸上限且无续读机制，存在「一次调用返回全量」的路径
6. 暴露内部堆栈或上游原始错误体
7. 本地 HTTP 绑 `0.0.0.0` 且不校验 `Host` / `Origin`
8. 用 `readOnlyHint` 承担安全职责

命中任一条：立即停止评分，按对应章节修复后重跑结果门与评分表。

## 4. 评级

| 总分 | 评级 | 含义与后续动作 |
|---:|---|---|
| ≥85 | 优秀 | 可发布；工具面自解释，零上下文模型一次选对工具 |
| 70–84 | 可用 | 能跑通评测；收 description 与错误文本（维度 2 / 7）后复评 |
| 55–69 | 需返工 | 频繁选错或 token 超预算，通常输在维度 2 / 5 / 7 |
| <55 | 不合格 | 重做工具划分（粒度、数量、primitive 形态） |

## 5. 出题约束（决定这道门是否有效）

| 约束 | 含义 | 违反后果 |
|---|---|---|
| READ-ONLY | 只用只读工具探索 | 题目会改状态，无法重跑 |
| INDEPENDENT | 每题不依赖其他题的答案或前置写操作 | 单题失败连带全部失败 |
| NON-DESTRUCTIVE | 不得要求修改数据才能得到答案 | 评测污染数据源 |
| IDEMPOTENT | 重复跑结果一致 | 分数不可比 |
| 需多次调用 | 每题要多次（可达数十次）工具调用，可能翻多页 | 测不出工具面能力 |
| 非关键词直查 | 不得包含目标内容的原词，用同义改写 / 推理 | 一个 grep 就能解出，测不出描述质量 |
| 答案唯一 | 单一、稳定、可字符串比较 | 比对必然误判 |
| 答案稳定 | 基于已关闭 / 已归档 / 固定时间窗的概念 | 「当前有多少 open issue」这类题必须删 |
| 答案形态多样 | ID / 名称 / 时间 / URL / 数值 / 布尔 / 多选都覆盖 | 只测一种形态，测不出字段完整性 |
| 答案非复杂结构 | 不得是列表或复杂对象 | 顺序 / 格式不可控 |

出题流程（照做，不要跳步）：

1. 读目标 API 文档（可并行）。
2. 列 `tools/list`，只看 schema 与 description，**此阶段不调工具**。
3. **不读服务器实现源码**——只用工具面与只读数据探索；读源码会让题目贴着实现走，失去评测意义。
4. 只读探索真实数据（`limit` < 10、按需翻页），挑稳定锚点。
5. 写 10 题，写死答案格式。
6. **自己动手解一遍**：改正错误答案；删掉涉及写操作或答案会变的题。

题干好 / 坏判据：

| 好题 | 为什么好 |
|---|---|
| 「Q3 2023 归档的、此前是组织内 fork 数最高的仓库，主要语言是什么？」 | 多跳、需推理、答案稳定（`Python`） |
| 「改进客户 onboarding、2023 年底完成的那个 initiative 的负责人在当时的职位名称？」 | 不含项目原词，需按语义定位，答案人类可读 |
| 「2024 年 1 月标记为 critical 的 bug 里，48 小时内解决比例最高的负责人是谁？」 | 需过滤 + 分组 + 计算 + 翻页，答案单一 |

| 坏题 | 问题 |
|---|---|
| 「当前有多少 open issue 指派给工程团队？」 | 答案随状态变化，不可比 |
| 「找标题为 "Add authentication feature" 的 PR，作者是谁？」 | 关键词直查即可命中 |
| 「列出所有主语言为 Python 的仓库」 | 答案是列表，顺序不可控，无法严格比对 |

## 6. 报告字段

评测报告至少包含：`model`、`transport`、`total_questions`、`correct`、`accuracy`、逐题 `question / expected / actual / tool_calls / error`。逐题的 `tool_calls` 是判断 token 经济性的辅助信号——同样的答案，调用次数与返回体量越大，维度 5 越差。

## 7. 落地顺序（改哪里收益最高）

1. 结果门（Accuracy）——最低门槛
2. 维度 2 / 3（description + 输入契约）——低成本高收益
3. 维度 5 / 6（token 与规模）
4. 维度 9（安全，含一票否决）
5. 其余维度（1 / 4 / 7 / 8 / 10）

## 8. 评测脚本的运行前提

- `pip install anthropic mcp`（或 `requirements.txt`）并设置 `ANTHROPIC_API_KEY`。
- stdio 模式下**不要**手工启动服务器，脚本负责拉起与回收。
- http / sse 模式必须先启动服务器，脚本只连接。
- 评测文件是唯一输入；报告用 `-o` 落盘并归档为发布 artifact。
