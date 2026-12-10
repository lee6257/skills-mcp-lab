# description 写法：公式、正反例与排他条件

> description 是**唯一的触发机制**：模型只凭 `name` + `description` 决定是否加载这个 skill。写不好，正文再好也等于不存在。

## 1. 公式

```
"<一句话：做什么，产出什么>。
 当用户 <原话 A> / <原话 B> / <原话 C>；
 或出现 <症状 D> / <症状 E> 时使用。
 覆盖 <范围 1>、<范围 2>、<范围 3>。
 [不用于 <相邻任务的 skill 名>。]"
```

四个要件缺一不可：

| 要件 | 作用 | 缺失后果 |
|---|---|---|
| 做什么 + 产出 | 让模型知道加载后能得到什么 | 与相邻技能无法区分 |
| 触发列举（3–6 条） | 命中用户真实措辞 | 从不自动触发 |
| 症状描述 | 命中「用户没说术语但在做这件事」的场景 | 只在用户说对术语时触发 |
| 范围 / 排他 | 划定边界，避免与兄弟技能竞争 | 两个技能互相抢触发 |

## 2. 长度与位置

- **200–1024 字符**。语料中手写 skill 的 description 中位数约 379 字符（官方/企业样本），p90 接近 1000。
- **1024 是硬上限**，超出部分被截断。
- **技能列表有总预算，溢出时宿主按最少使用丢弃条目** → 把最有代表性的用例写在最前面。
- 触发列举用**分号或逗号**分隔，不要用大段散文；模型对并列结构更敏感。

## 3. 正反例（照抄改写即可）

| # | 反例 | 为什么坏 | 正例 |
|---|---|---|---|
| 1 | `用于处理文档的技能` | 无触发词、无范围、无产出 | `创建与编辑 Word（.docx）文档、基于模板填充合同、批量替换样式时使用。当用户提到 docx/Word 文档、需要生成带页眉页脚的正式文档、或要把 Markdown 转成 Word 时使用。` |
| 2 | `docx` | 太短，零信息 | 同上 |
| 3 | `帮助你把代码写得更好，遵循最佳实践` | 纯价值主张，不可判定 | `审查 Spring/Java 代码的安全与并发缺陷并产出可提交的修复补丁。当用户要求 code review、审查 PR、排查空指针/事务/连接池问题时使用；不用于前端代码（那是 frontend-review）。` |
| 4 | `数据库工具` | 无场景 | `生成并解释 PostgreSQL 查询计划，定位慢查询。当用户提供 EXPLAIN ANALYZE 输出、问「为什么这条 SQL 慢」、或要做索引优化时使用。` |
| 5 | `管理 GitHub 相关操作` | 与其它 GitHub skill 撞车 | `创建/更新 issue、按模板整理 bug 报告、关联 PR。当用户说「提一个 issue」「把这个问题整理成工单」时使用；PR 审查请用 pr-review。` |
| 6 | `这是一个关于 PPT 的技能，可以让你的演示更专业` | 无触发、无范围 | `按给定大纲生成 .pptx 演示文稿，套用企业模板并输出讲稿。当用户要求做 PPT/幻灯片/汇报材料，或提供大纲要求成稿时使用。` |
| 7 | `API 文档写作` | 无输入输出 | `从 OpenAPI 规格生成人类可读的 API 文档站，含示例与错误码表。当用户提供 openapi.yaml、要求补全接口文档、或生成 SDK 使用示例时使用。` |
| 8 | `测试相关` | 无触发 | `为已有函数补齐单元测试并保证覆盖率门禁通过。当用户要求「补测试」「覆盖率不达标」「给这个类写测试」时使用；不用于端到端测试（e2e-testing）。` |
| 9 | `数据分析` | 无场景 | `对 CSV/Excel 数据做清洗、透视与图表，输出可复现的分析报告。当用户提供表格文件并要求汇总、对比、找出异常或生成图表时使用。` |
| 10 | `Use this skill for programming` | 过宽，抢所有编程任务 | `把一次成功的发布流程固化为可重复执行的步骤：构建、闸门、灰度、回滚。当用户要求「发版」「上线」「走发布流程」时使用。` |

从语料直接提炼的三个可迁移句式：

1. **「X 场景 + Y 产物 + when 列表」**（官方 docx/pdf/xlsx 系列）
   `Use this skill any time a spreadsheet file is the primary input or output... Trigger especially when the user references a spreadsheet file by name or path — even casually...`
   → 关键手法：**把用户的随口说法也写进触发条件**（"even casually"）。

2. **「症状描述式」**（生产仓库内部 skill，如 testing）
   `Use when choosing between driving the server through an MCP client and calling its functions directly; when writing a protocol-level test...; or when a test is skipped or passes against a stale build.`
   → 关键手法：**触发条件写的是「你正卡在哪个决策点」，而不是任务名**。

3. **「工程流程 + 排他」**（superpowers 系列）
   `Use when a task has more than one plausible approach and the user has not chosen one; do not use for one-line fixes.`
   → 关键手法：**同一句里给出「何时用」和「何时不用」**。

## 4. 中英混排与跨语言触发

中文用户经常用英文术语（MCP、skill、PR、docx），英文宿主也可能用英文提问。做法：

- 中文句式为主 + 保留英文关键词：`当用户提到 docx / Word 文档 / 合同模板时使用`。
- 至少出现一次英文动词短语（`use when ...`），让英文上下文也能命中。
- 不要在 description 里放 emoji 或长 URL（占字符且不提升判定）。

## 5. 排他条件（避免兄弟技能互抢）

技能库里 skill 越多，description 越要互相划界。写法：

```yaml
description: "…。当用户要求 X 时使用；不用于 Y（用 other-skill）与 Z（用 third-skill）。"
```

规则：

- **排他对象要写对方的确切 name**，不要写「其它技能」。
- 只在**真实重叠**时才写排他；滥写会让模型在边界任务上犹豫。
- 新增技能后，回头检查已有技能的排他条件是否仍然正确（新技能最容易压低旧技能的触发率）。

## 6. 自检（30 秒）

拿 description 问自己：

1. 一个没见过这个技能的模型，能否只凭这句话判断「现在该加载」？
2. 用户会用这种说法开口吗？（把 description 读给非技术同事听，他会不会说「我就是这么说的」）
3. 与相邻技能有没有**可区分的判定线**？
4. 字符数在 200–1024 之间？关键用例在前 120 字符内？
5. 含 `#` 或 `:` 的地方加引号了吗？

五项全过再写正文。
