# 语料体检结果分析（1,969 个 SKILL.md）

> 执行工具：`03-skills/skill-library-audit/scripts/audit_library.mjs`（用 `skill-authoring` 现场造出来，再用它检验语料）
> 原始报告：[audit-corpus-skills.md](audit-corpus-skills.md)｜原始数据：[audit-corpus.json](audit-corpus.json)
> 最终运行：2026-12-10 13:50（Asia/Shanghai）｜退出码 1（存在 P0，符合预期）
> 语料随补克隆扩容，本文件经历过 **963 → 1,041 → 1,275 → 1,464 → 1,969** 五次重跑：同一脚本、同一口径、只换数据。

## 0. 方法与三次指标校准

只做**可机械判定**的检查（15 项，见 `03-skills/skill-library-audit/references/audit-rules.md`）。首轮结果出来后做了三次校准：

| 校准 | 原因 | 处理 |
|---|---|---|
| `noBoundary` 由 P2 → **P3（建议级）** | 1,863/1,969（95%）都缺「何时不要用」，算缺陷会让零缺陷率失真 | P3 不计入结论与评分 |
| `refMissing` 由 P1 → **P2（需人工确认）** | 语料大量是示例路径（`references/*.md`、模板里的 `assets/logo.png`） | 跳过含 `*`、尖括号、`...` 的引用并降级 |
| 零缺陷口径 | 原实现把 P3 也算进「有缺陷」 | 改为 `P0+P1+P2 == 0` 才算零缺陷 |

## 1. 总览

| 指标 | 数值 |
|---|---|
| 技能数 | 1,969（44 个来源仓库） |
| 零缺陷 | 595（30.2%） |
| 重写（P0） | 190（9.7%） |
| 返工（P1） | 1,068（54.2%） |
| 小修（P2） | 116（5.9%） |
| 缺陷命中 Top 3 | `noBoundary` 1863（P3）／`descTrigger` 1210（P1）／`name` 148（P0） |

## 2. 按来源仓库（质量与来源强相关）

| 来源 | 技能数 | 零缺陷 | P0 | 缺触发句 | 平均分 |
|---|---:|---:|---:|---:|---:|
| `awesome-lists/composio-awesome-claude-skills`（批量生成） | 864 | 8 | 93 | 849 | 89 |
| `skills/github-awesome-copilot`（GitHub 官方集合） | 494 | 200 | 39 | 238 | 93 |
| `skills/wshobson-agents` | 185 | 169 | 1 | 0 | **100** |
| `mcp-servers/stripe-agent-toolkit` | 77 | 63 | 0 | 7 | 99 |
| `skills/anthropics-claude-plugins-official` | 62 | 40 | 6 | 6 | 94 |
| `skills/aws-apex-skills` | 38 | 14 | 0 | 15 | 94 |
| `mcp-servers/cyanheads-git-mcp` / `cyanheads-obsidian-mcp` | 35 / 35 | 15 / 15 | 2 / 2 | 8 / 8 | 95 |
| `skills/obra-superpowers-skills`（v2 拆分库） | 31 | 0 | **31** | 27 | 53 |
| `skills/anthropics-skills` | 20 | 9 | 2 | 3 | 94 |
| `mcp-servers/github-mcp-server` | 18 | 1 | 0 | 17 | 92 |
| `mcp-tooling/fastmcp` | 16 | 5 | 2 | 10 | 90 |
| `skills/obra-superpowers` | 15 | 12 | 0 | 1 | 99 |
| `mcp-tooling/mcp-inspector` | 12 | 9 | 0 | 3 | 98 |
| `mcp-servers/mcp-servers` | 11 | 8 | 0 | 1 | 98 |
| `mcp-servers/context7` / `smithery-cli` / `supabase-mcp` / `python-sdk` | 10 / 2 / 1 / 1 | 全满 | 0 | 0 | **100** |
| `mcp-servers/awslabs-mcp` | 8 | 1 | 6 | 1 | 76 |
| `mcp-tooling/mcp-ts-sdk` | 7 | 0 | 5 | 5 | 61 |
| 其余（microsoft-mcp、vivy-yi、mcp-spec、mongodb、mcp-use） | 33 | 24 | 2 | 12 | 61–96 |

## 3. 七个值得记住的发现

### ① 主要问题不是「格式写错」，而是「触发没设计」

190 个 P0 里 **93 个来自同一次批量生成**（composio 的 `composio-skills/`，`name` 以连字符开头，官方校验器直接拒）。
但真正的普遍问题是 **`descTrigger`：1,210 个（61%）技能的描述里没有任何触发条件**——同样结构合规的两个库，一个能被自动触发、另一个只能手动点名。

### ② 「官方集合」不等于高质量

`github-awesome-copilot`（GitHub 官方 prompts/instructions 集合）494 个技能：零缺陷 200（40%）、平均 93、39 个 P0。它比批量生成的好，但明显不如 `wshobson-agents`（平均 100、169/185 零缺陷）与 `stripe-agent-toolkit`（99、63/77）。
**结论：看仓库归属选模板会踩坑，要看它的校验链路与维护纪律。**

### ③ 同一个作者的「拆分仓库」用了另一套约定——规范分裂是真实成本

`obra/superpowers`（99 分）与其拆出的 `obra/superpowers-skills`（53 分、31 个 P0）frontmatter 完全不同：

```yaml
name: Preserving Productive Tensions        # Title Case + 空格 → 不符合 kebab-case
description: Recognize when disagreements reveal valuable context...
when_to_use: when oscillating between equally valid approaches...   # 自定义字段
version: 1.1.0
```

不是「写得烂」，而是**换了一套约定**：触发条件从 `description` 拆到 `when_to_use`，`name` 改成人类可读标题。
代价：只认 `name`+`description` 的宿主触发率下降；`name` 非 kebab-case 被官方校验器判 FAIL。全语料 **37 个技能使用 `when_to_use`**。
结论：跨宿主迁移时，**约定本身要比内容先对齐**（对应 `skill-authoring/references/hosts.md`）。

### ④ 官方仓库自己也违规——正好命中我们写下的两条硬约束

- `anthropics-skills/skills/claude-api`：**description 1,068 字符 > 1,024 上限**（官方 `quick_validate.py` 判 FAIL），正文 114KB。
- `anthropics-skills/template`：`name: template-skill` 与目录名 `template` 不一致，正文 33 字符。

**规则要从校验器与大规模统计来，不能从单个样本的观感来。**

### ⑤ 工程仓库里的 skill 常缺触发设计（不是格式问题）

`github-mcp-server` 18 个仓库内 skill：格式几乎全过，17 个缺触发句——写给「已经在仓库里工作的人」，不需要靠 description 判断该不该读。
可迁移判据：**面向外部用户的 skill 必须写触发句；仓库内流程 skill 可以只靠索引表**（代价是无法被模型自动触发）。

### ⑥ 「长文件」集中在流程型与企业样板，不是普遍病

仅十余个技能正文 >30KB，代表是 `issue-triage`、`release`、`security-advisory`（仓库级流程）、`add-azure-mcp-tools`、`claude-api`、`eks-security`。
参考型/流程型的长文件可以正当，前提是**用 H2 做跳读索引或把执行下沉到 scripts/**；盲目拆 references 并不会让主文件变短。

### ⑦ 「三方库里的 skill」质量差异最大

同一批生产级 MCP 仓库（awslabs 76、mcp-ts-sdk 61、fastmcp 90、mcp-inspector 98、context7 100）说明：**仓库工程水平高 ≠ 附带 skill 写得好**。附属 skill 往往是最后补的，最容易缺触发与边界。

## 4. MCP 侧（37 个有效仓库 / 986 个工具注册）

| 信号 | 结果 |
|---|---|
| 有测试 | 33/37（89%） |
| 有 CI | 34/37（92%） |
| 有 Dockerfile | 20/37（54%） |
| 有 `examples/` | 19/37（51%） |
| 语言分布 | ts 19、py 12、js 3、go 2、cs 1 |
| README 长度中位数 | 3,246 字符（「配置」「故障排查」章节仍普遍缺失） |

> 注：`analyze-mcp.mjs` 已修复 CI 探测的正斜杠 bug（见 `verification.md` 第 7 节）；SDK 仓库的工具名统计包含测试/示例 fixture，不代表生产工具面。

## 5. 可执行建议

1. **接手任何技能库，先跑一遍**：`node 03-skills/skill-library-audit/scripts/audit_library.mjs <库> --json before.json --md report.md`
2. **修复顺序**：`name/descLen` 等 P0（死技能）→ `descTrigger`（触发率，收益最大）→ `unlinked`/`huge`（可维护性）
3. **不要修第三方镜像**：composio 的 864 个按「跳过原则」只记录不修——与上游同步会被覆盖
4. **先对齐约定再谈内容**：迁宿主前，把 `name`/`description`/`when_to_use` 等映射写进 `references/hosts.md`
5. **修完必须复检**：比较两份 JSON 的 `verdicts` 与 `issueFreq`，把差值写进交付

## 6. 局限

- 静态检查，不判断语义正确性（描述是否准确、示例是否可用）——需要 `skill-authoring/references/evaluation.md` 的执行测试
- `refMissing` 有少量误报（示例路径），报告中保留为「需人工确认」
- `name` 的 P0 按官方 spec 判定；若目标宿主接受 Title Case（如 superpowers 自己的宿主），属于**约定差异**而非缺陷
- `VoltAgent/awesome-agent-skills` 克隆失败（空响应），语料缺这一份索引
