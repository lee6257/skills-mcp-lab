// fix-notes.mjs — 修复被 PowerShell 转义破坏的追加段落（反引号 + 数字被当成控制字符）
import fs from 'node:fs';

const LAB = 'C:/AI_Project/workspace/ai基础知识理解/skills-mcp-lab';

const BT = '`'; // 反引号，避免在字符串里写裸反引号
const note = [
  '',
  '---',
  '',
  '## 附：口径补记（报告生成之后的变化）',
  '',
  '本报告的统计主体是 **963 个 SKILL.md 的分析快照**（' + BT + '02-analysis/raw/skills.json' + BT + ' 首次全量运行时的结果）。',
  '报告完成后，网络恢复又补入 2 个仓库，新增 **78 个 SKILL.md**：',
  '',
  '| 仓库 | 新增 SKILL.md | 归类 |',
  '|---|---:|---|',
  '| ' + BT + 'stripe/agent-toolkit' + BT + ' | 77 | ' + BT + 'D-late-arrival' + BT + '（不参与 A/B/C 分层统计） |',
  '| ' + BT + 'mongodb-js/mongodb-mcp-server' + BT + ' | 1 | ' + BT + 'D-late-arrival' + BT + ' |',
  '',
  '因此：',
  '',
  '- **A/B/C 三层的所有数字（76 / 15 / 872，以及各层中位数、覆盖率）仍然有效**——快照之后到达的内容被隔离在新分层里，不会篡改原文结论。',
  '- 当前语料实际为 **1,041 个 SKILL.md**；' + BT + 'skills-summary.json' + BT + '、' + BT + 'pattern-library.md' + BT + '、' + BT + 'catalog-skills.md' + BT + ' 已按 1,041 重新生成（' + BT + 'catalog-skills.md' + BT + ' 新增 ' + BT + 'D-late-arrival' + BT + ' 一节）。',
  '- 若要连这批一起重算分层统计：把 ' + BT + '04-scripts/analyze-skills.mjs' + BT + ' 中 ' + BT + 'D-late-arrival' + BT + ' 的两个仓库加入 ' + BT + 'REPO_TIER' + BT + '，再依次重跑 ' + BT + 'analyze-skills.mjs' + BT + '、' + BT + 'analyze-patterns.mjs' + BT + '、' + BT + 'build-catalog.mjs' + BT + '。',
  '',
  '### 更正（分析器修复后）',
  '',
  BT + '04-scripts/analyze-mcp.mjs' + BT + ' 的 ' + BT + 'hasCI' + BT + ' 原用正斜杠匹配 ' + BT + '.github/workflows' + BT + '，在 Windows 反斜杠路径下**全判 false**（上文所记的 0/11 即由此产生；人工核对曾得 7/11）。已修正为 ' + BT + '/[\\\\/]\\.github[\\\\/]workflows[\\\\/]/' + BT + ' 并重跑：',
  '',
  '| 指标 | 修复后（11 个有效仓库） |',
  '|---|---|',
  '| 有 CI | **9/11（82%）** |',
  '| 无 CI | 2 个：' + BT + 'anthropics-skills' + BT + '、' + BT + 'obra-superpowers' + BT + '（与语料地图第 8 节一致） |',
  '| 有测试 | 8/11 |',
  '| 有 Dockerfile | 4/11 |',
  '| 有 ' + BT + 'examples/' + BT + ' | 4/11 |',
  '',
  '因此上文「自动探测全假阴性」应读作**已修复的探测缺陷**；结论不变的部分是：**不要用单一自动信号给仓库定级**，需人工复核（这也是 ' + BT + '02-corpus-map.md' + BT + ' 评级同时列出「测试 / workflows / docs」三个**实点**的原因）。',
  ''
].join('\n');

const verNote = [
  '',
  '## 7. 过程中发现并修正的缺陷',
  '',
  '| # | 缺陷 | 影响 | 处置 |',
  '|---|---|---|---|',
  '| 1 | ' + BT + 'analyze-mcp.mjs' + BT + ' 的 ' + BT + 'hasCI' + BT + ' 用正斜杠匹配 ' + BT + '.github/workflows' + BT + '，在 Windows 反斜杠路径下全判 false | 首版统计称「CI 覆盖 0/11」 | 已改为 ' + BT + '/[\\\\/]\\.github[\\\\/]workflows[\\\\/]/' + BT + ' 并重跑：**9/11 有 CI**；两份报告已追加更正段落 |',
  '| 2 | 校验器把「散文里举例的文件名」误判为缺失引用 | 自带 skill 报 error | 改为区分**强引用**（行内代码/链接，缺失→error）与**弱引用**（散文，缺失→info） |',
  '| 3 | 校验器把行内代码内容剥掉后再查路径 | 真实引用漏检，误报 ' + BT + 'REF-UNLINKED' + BT + ' | 只剔除围栏代码块，保留行内代码 |',
  '| 4 | Windows PowerShell 5.1 按 ANSI 读取无 BOM 的 ' + BT + '.ps1' + BT + ' | 含中文路径的脚本参数变乱码、克隆全部失败 | 所有脚本改为 ASCII-only + ' + BT + '$PSScriptRoot' + BT + ' 解析根目录 |',
  '| 5 | 分析口径在补克隆后漂移（963 → 1041） | 报告与原始 JSON 可能不一致 | 新增 ' + BT + 'D-late-arrival' + BT + ' 分层隔离快照后到达的 78 条，A/B/C 三层数字保持不变；三份报告追加口径补记 |',
  '| 6 | 追加段落经 PowerShell here-string 时，反引号+数字被当作转义（' + BT + '`0' + BT + ' = NUL） | 追加文本出现缺字 | 改用 Node 以 UTF-8 直接写入 |',
  ''
].join('\n');

const files = [
  ['02-analysis/01-structure-findings.md', '## 附：口径补记', note],
  ['05-reports/executive-summary.md', '## 附：口径补记', note],
  ['02-analysis/02-corpus-map.md', '## 附：口径补记', note],
  ['05-reports/verification.md', '## 7. 过程中发现并修正的缺陷', verNote]
];

for (const [rel, marker, text] of files) {
  const p = LAB + '/' + rel;
  let src = fs.readFileSync(p, 'utf8');
  const idx = src.indexOf(marker);
  if (idx >= 0) src = src.slice(0, idx).replace(/\s+$/, '') + '\n';
  fs.writeFileSync(p, src + text, 'utf8');
  console.log('fixed', rel, '->', fs.readFileSync(p, 'utf8').length, 'chars');
}
