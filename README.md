# Skills × MCP 研究实验室

![License](https://img.shields.io/badge/license-MIT-blue)
![SKILL.md](https://img.shields.io/badge/SKILL.md-1%2C969-orange)
![Repos](https://img.shields.io/badge/repos-44-informational)
![MCP](https://img.shields.io/badge/MCP%20servers-37-success)
![Packages](https://img.shields.io/badge/skill%20packages-5-brightgreen)

**把 GitHub 上写得好的 Skills 与 MCP 项目拆开看结构，蒸馏成 5 个可直接安装的技能包。**

语料不是「收藏夹」，是**规则来源**：每条结论都能回溯到具体仓库、文件或统计数字；8 条结论与直觉相反（例如「加 references 并不会让主文件变短」「禁令对『形状不对』类失败会反噬」）。

📖 **在线阅读**：[lee6257.github.io/skills-mcp-lab](https://lee6257.github.io/skills-mcp-lab/)

## 目录

- [5 个技能包速查](#packages) · [30 秒上手](#quick) · [语料规模](#corpus) · [证据链](#evidence)
- [目录结构](#tree) · [各宿主安装](#install) · [网络与代理](#proxy) · [已知缺口](#gaps)

<a id="packages"></a>
## 5 个技能包速查

| 技能包 | 一句话 | 何时用 | 入口 |
|---|---|---|---|
| **skill-authoring** | 写/改/评审一个 SKILL.md：触发词公式、渐进式披露、5 类骨架、测试法 | 「帮我把这套流程做成技能」 | [SKILL.md](03-skills/skill-authoring/SKILL.md) |
| **mcp-authoring** | 写一个可发布的 MCP 服务器：工具契约、schema、分页、安全、10 维评分 | 「帮我写个 MCP server」 | [SKILL.md](03-skills/mcp-authoring/SKILL.md) |
| **skill-mcp-architect** | 选型：该做 skill 还是 MCP？两层架构怎么分工 | 「我该做哪个 / 怎么组合」 | [SKILL.md](03-skills/skill-mcp-architect/SKILL.md) |
| **skill-mcp-review** | 单体体检与打分，输出可复检的修复建议 | 「帮我看看这个能不能上线」 | [SKILL.md](03-skills/skill-mcp-review/SKILL.md) |
| **skill-library-audit** | **批量**体检整个技能库：15 项检查 + P0/P1/P2 修复队列 | 「把这批 skill 整体检查一遍」 | [SKILL.md](03-skills/skill-library-audit/SKILL.md) |

<a id="quick"></a>
## 快速开始（四条路径）

**A. 我现在要写一个 skill**
1. 读 `03-skills/skill-authoring/SKILL.md`（或直接告诉 agent：「按 skills-mcp-lab/03-skills/skill-authoring 执行」）
2. 生成骨架：`node 03-skills/skill-authoring/scripts/scaffold_skill.mjs --name my-skill --type workflow --out <目录>`
3. 自检：`node 03-skills/skill-authoring/scripts/validate_skill.mjs <skill目录>`

**B. 我现在要写一个 MCP 服务器**
1. 读 `03-skills/mcp-authoring/SKILL.md`
2. 从 `03-skills/mcp-authoring/assets/templates/` 复制 TS 或 Python 骨架
3. 按 `03-skills/mcp-authoring/references/evaluation.md` 的 10 维评分表与 8 条一票否决自查

**C. 我手上已有一批 skill，想先体检**
1. `node 03-skills/skill-library-audit/scripts/audit_library.mjs <库根目录> --json before.json --md report.md`
2. 按报告里的 P0 → 缺陷类型批量修 → 复检；方法与替换规则见 `03-skills/skill-library-audit/references/triage.md`
3. 本项目对自己语料的实战结果：`05-reports/audit-corpus-findings.md`

**D. 我想先看研究结论**
1. `05-reports/executive-summary.md`（2 页决策摘要）
2. `02-analysis/01-structure-findings.md`（结构与内容量化报告）
3. `05-reports/pattern-library.md`（可直接仿写的模式库）
4. `02-analysis/02-corpus-map.md`（每个仓库学什么）

<a id="tree"></a>
## 目录结构

```
skills-mcp-lab/
├── 00-manifest/            语料清单与元数据
│   ├── repos.json          第一批（30 个仓库，含"为什么选它"）
│   ├── repos-extra.json    第二批（14 个补充仓库）
│   ├── repo-meta.json      GitHub 元数据（stars/license/pushed_at）
│   └── clone-log/          克隆日志与网络中断记录
├── 01-corpus/              原始语料（只读，不改）
│   ├── awesome-lists/      索引类仓库（MCP/Skills 清单）
│   ├── skills/             技能库（官方 / 企业 / 社区）
│   ├── mcp-servers/        MCP 服务器实现（官方 / 生产级）
│   ├── mcp-tooling/        SDK、脚手架、调试工具
│   └── protocol/           协议规范
├── 02-analysis/
│   ├── raw/                机器分析结果（skills.json / patterns.json / mcp.json）
│   ├── notes/              深度阅读笔记（3 份，共 ~1400 行）
│   ├── 01-structure-findings.md   定量分析报告
│   └── 02-corpus-map.md    仓库地图：学什么
├── 03-skills/              交付物：5 个技能包
├── 04-scripts/             分析与克隆脚本（可复现）
└── 05-reports/             可读报告与目录
    ├── executive-summary.md
    ├── pattern-library.md
    ├── catalog-skills.md   1041 个 SKILL.md 的目录
    ├── audit-corpus-skills.md / .json   1041 个技能的批量体检原始报告
    ├── audit-corpus-findings.md         体检结果分析与三次校准记录
    └── catalog-skills.csv
```

<a id="corpus"></a>
## 语料规模（截至本次整理）

| 指标 | 数值 |
|---|---|
| 克隆仓库 | **44 个目录（全部有内容）** |
| 磁盘占用 | **1,381.7 MB = 1.35 GB**（9 GB 预算的 **15.0%**） |
| 真实文件数 | 43,196（不含 `.git`） |
| `SKILL.md` 总数 | **1,969**（批量生成 864 + 官方/社区手写约 1,100） |
| MCP 有效仓库 / 工具注册 | 37 个 / 986 个 |
| 覆盖 | Skills 结构（官方/企业/社区/插件市场）、MCP 实现（协议规范+双语言 SDK+生产级）、脚手架与索引 |

> **统计口径**：`02-analysis/01-structure-findings.md` 等研究类报告的主体是 **963 个 SKILL.md 的分析快照**，其后的补克隆以 `D-late-arrival` 分层隔离，**不篡改 A/B/C 三层已有数字**；`raw/*.json`、`catalog-skills.md`、体检报告则每次按最新语料重算（当前 1,275）。

> **9 GB 约束**：所有文件合计 215 MB，远低于上限。体积不是瓶颈，网络可达性才是——部分仓库（如 `modelcontextprotocol/python-sdk`、`mcp-spec`、`punkpeye/awesome-mcp-servers`）在克隆窗口内未取到，`00-manifest/clone-log/rescue-status.txt` 有逐次记录，`04-scripts/rescue-clone.ps1` 会在网络恢复后自动补齐。

<a id="evidence"></a>
## 证据链（为什么这些规则可信）

```
01-corpus/                      ← 原始仓库（可核对）
   ↓ 04-scripts/analyze-*.mjs
02-analysis/raw/*.json          ← 可复算的指标（描述长度、章节词频、布局占比…）
   ↓ 04-scripts/analyze-patterns.mjs + subagent 深读
05-reports/pattern-library.md   ← 人可读的模式库
02-analysis/notes/*.md          ← 逐条带出处的深度笔记
   ↓ 人工归并 + 冲突裁决
03-skills/*/SKILL.md            ← 可执行的技能包
03-skills/*/references/evidence.md  ← 每条规则 → 证据文件/统计
```

关键原则：**规则必须能填进证据表**（见 `03-skills/skill-authoring/references/evidence.md`）。填不进去的，多半是个人偏好而非可迁移规律。

<a id="reproduce"></a>
## 复现与更新

```powershell
# 1) 重新拉取/补齐语料（网络不稳时自动重试，最长 60 轮）
powershell -NoProfile -ExecutionPolicy Bypass -File 04-scripts/rescue-clone.ps1 -MaxRounds 60

# 2) 重新计算指标
node 04-scripts/analyze-skills.mjs      # → 02-analysis/raw/skills.json
node 04-scripts/analyze-patterns.mjs    # → patterns.json + pattern-library.md
node 04-scripts/analyze-mcp.mjs         # → mcp.json
node 04-scripts/build-catalog.mjs       # → catalog-skills.md/.csv

# 3) 校验技能包
node 03-skills/skill-authoring/scripts/validate_skill.mjs 03-skills/skill-authoring
```

<a id="install"></a>
## 如何在各宿主里使用这 5 个技能包

一键安装（会复制并逐个校验）：

```powershell
# Claude Code（装到 ~/.claude/skills）
powershell -NoProfile -ExecutionPolicy Bypass -File 04-scripts/install-skills.ps1 -TargetHost claude
# 自定义目录（Codex / Cursor / 任意宿主）
powershell -NoProfile -ExecutionPolicy Bypass -File 04-scripts/install-skills.ps1 -TargetHost custom -Target D:\my\skills
```

| 宿主 | 做法 |
|---|---|
| 当前会话 / DSH | 直接告诉 agent 读 `03-skills/<包>/SKILL.md`；DSH 的用户级技能由 preset/bundle 提供，若要进入技能目录需把包做成 bundle（参考 `dsh-doc` 技能） |
| Claude Code | 复制到 `.claude/skills/<name>/` 或 `~/.claude/skills/<name>/`，`claude plugin validate` 校验 |
| Codex / 通用 agent | 复制到 `.agents/skills/<name>/` 或 `~/.codex/skills/<name>/` |
| Cursor | 复制到 `.cursor/skills/<name>/`，或让 rules 指向 SKILL.md |
| 团队分发 | 直接打包整个包目录为 zip（包内不依赖目录外路径） |
| Cursor | 复制到 `.cursor/skills/<name>/`，或让 rules 指向 SKILL.md |
| 团队分发 | 直接打包整个包目录为 zip（包内不依赖目录外路径） |

<a id="gaps"></a>
## 已知缺口

- 语料缺口：部分高星 MCP 仓库（Python SDK、inspector、fastmcp、github-mcp-server、playwright-mcp 等）在克隆窗口内网络不可达；补齐后需重跑 `analyze-mcp.mjs` 并更新报告。
- 技能评测未在本机跑通模型调用（无可用 API 配额），触发测试方法已在 `skill-authoring/references/evaluation.md` 写好，需在真实宿主里执行。
- MCP 工具名自动提取对 C# attribute 式（microsoft/mcp）与部分 TS 注册式不完整，报告中已标注为人工抽样结论。




<a id="proxy"></a>
## 网络与代理（本机实测）

这台机器上 **git 必须显式挂代理**，否则表现为「偶发成功、多数 21 秒超时」：

```powershell
# 单次验证
git -c http.proxy=http://127.0.0.1:7890 -c https.proxy=http://127.0.0.1:7890 ls-remote --exit-code --heads https://github.com/modelcontextprotocol/python-sdk.git

# 补齐语料（脚本已内置 -ProxyUrl）
powershell -NoProfile -ExecutionPolicy Bypass -File 04-scripts/clone-priority.ps1 -ProxyUrl http://127.0.0.1:7890
powershell -NoProfile -ExecutionPolicy Bypass -File 04-scripts/rescue-clone.ps1  -ProxyUrl http://127.0.0.1:7890
```

要点：
- 系统代理登记在注册表（WinINET，`ProxyEnable=1` / `127.0.0.1:7890`），但 **git 不读注册表**，必须传 `-c http.proxy=...`（脚本已封装）。
- `curl` / `gh` 在本环境即使设置了 `HTTPS_PROXY` 也无法连通，**只用 git 取语料**；仓库元数据（stars/license）已在 `00-manifest/repo-meta.json`。
- 克隆参数：`--depth 1 --single-branch` + `core.longpaths=true`；大仓库（协议规范 150MB、fastmcp 95MB、awslabs 94MB）需要 1–3 分钟。

