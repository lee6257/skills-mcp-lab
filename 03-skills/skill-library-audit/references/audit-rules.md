# 体检规则定义（脚本在判什么）

> 对应 `scripts/audit_library.mjs` 的 `checks` 表。每项都是**可机械判定**的；不可判定的（内容是否正确、示例是否有用）不在本表，见文末「不做的事」。

## 1. 检查项与级别

| 代码 | 级别 | 判定逻辑 | 为什么重要 |
|---|---|---|---|
| `fm` | P0 | 文件不以 `---` 开头，或 frontmatter 未闭合 | 宿主读不到 name/description，skill 等于不存在 |
| `name` | P0 | 缺失 / 不匹配 `^[a-z0-9]+(-[a-z0-9]+)*$` / 长度 >64 / 与目录名不一致 | 大小写敏感文件系统、多宿主按目录加载时会错位 |
| `descMissing` | P0 | frontmatter 无 `description` | 唯一的触发机制缺失 |
| `descLen` | P0 | 长度 <60 或 >1024 | 太短无法判定，太长被截断（触发词可能正好在尾部） |
| `descAngle` | P0 | description 含 `<` 或 `>` | 官方校验器直接拒绝 |
| `descTrigger` | P1 | 不含 `Use when` / `当…时` 等触发句式 | 模型无法判断何时加载 |
| `fmUnknown` | P1 | 含白名单（name/description/license/allowed-tools/metadata/compatibility）与宿主扩展（disable-model-invocation/argument-hint/user-invocable/version/requires）之外的键 | 严格宿主校验会失败 |
| `stub` | P1 | 正文 <400 字符 | 占位 skill 会污染触发与信任 |
| `bom` | P1 | 文件带 UTF-8 BOM | frontmatter 解析可能失败 |
| `refMissing` | P2 | 行内代码/链接引用的 `references/`、`assets/` 文件不存在（跳过占位符/通配符/目录；向上 4 层内找不到才算） | 语料里有大量示例路径，需人工确认 |
| `huge` | P2 | 正文 >30,000 字符 | 上下文炸弹；应下沉 scripts/references |
| `noBoundary` | **P3（建议级）** | 无「何时不要用 / Do not use / Not for / 不适用」 | 误触发的主要来源；但语料 97% 都缺，计入会让指标失真 |
| `unlinked` | P2 | 存在 references/scripts/assets，但正文没有行内引用 | 拆了没人读 = 白拆 |
| `todo` | P2 | 含 TODO/TBD/FIXME/待补充/待填写 | 半成品 |
| `readme` | P2 | skill 目录内有 README.md | 官方约定：说明写进 SKILL.md 或 references/ |

## 2. 评分算法

```
score = 100 − 30×P0 − 8×P1 − 3×P2      （下限 0；P3 不计分）
verdict: P0>0 → 重写；否则 P1>0 → 返工；否则 P2>0 → 小修；否则 通过
零缺陷 = P0+P1+P2 == 0（P3 允许存在）
```

设计意图：

- **P0 一票否决**：一个坏 frontmatter 的技能分数再高也不能用，所以权重必须足以把它压到「重写」档。
- **P1 决定是否返工**：能加载但触发/引用不可靠，属于「上线前必修」。
- **P2 只做排期**：不阻塞发布，但影响长期可维护性。
- **P3 是建议**：出现频次极高（如缺负向边界），计入会让「零缺陷率」失真，因此单独统计。
- 分数只用来**排序**，不用来衡量质量。判断结论看 `verdict`。

## 3. 扫描范围

- 递归查找所有名为 `SKILL.md`（大小写不敏感）的文件
- 跳过 `.git`、`node_modules`、`dist`、`build`、`.venv`、`venv`、`__pycache__`、`target`、`vendor`、`.next`
- 每个 SKILL.md 视为一个技能；同名技能在不同目录会被分别统计（便于按来源目录定位）

## 4. 已知局限（不要过度解读）

| 局限 | 说明 |
|---|---|
| 只做静态检查 | 不判断内容是否正确、示例是否有效、流程是否可执行 |
| 触发句靠正则 | 中英文变体可能漏判（如「使用场景」未列入）；漏判记为 P1 时建议人工复核 |
| 不解析 YAML 嵌套结构 | 只取顶层键；`metadata:` 下的子键不计入 `fmUnknown` |
| 不检查脚本质量 | `scripts/` 里是否有依赖、是否非 0 退出、是否交互式，需要人工抽查 |
| 目录内其他文件的体量 | 只统计 SKILL.md 正文；大素材（>5MB）需要单独用 `validate_skill.mjs` |

## 5. 不做的事（交给别的技能）

- **语义质量**（描述是否准确、示例是否可用）→ `skill-authoring/references/evaluation.md` 的执行测试与 with/without 对照
- **单个 skill 的格式深检**（含引用可达性、allowed-tools 格式、超大文件）→ `skill-authoring/scripts/validate_skill.mjs`
- **MCP 服务器审查** → `skill-mcp-review`（结果门 + 10 维评分）

