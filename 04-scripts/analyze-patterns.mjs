// Pattern miner: turns the raw skill metrics into evidence-backed writing patterns.
// Emits 02-analysis/raw/patterns.json + 05-reports/pattern-library.md
import fs from 'node:fs';
import path from 'node:path';

const ROOT = 'C:/AI_Project/workspace/ai基础知识理解/skills-mcp-lab';
const RAW = path.join(ROOT, '02-analysis', 'raw');
const REP = path.join(ROOT, '05-reports');
fs.mkdirSync(REP, { recursive: true });

const rows = JSON.parse(fs.readFileSync(path.join(RAW, 'skills.json'), 'utf8'));
const A = rows.filter(r => r.tier === 'A-official');
const AB = rows.filter(r => r.tier === 'A-official' || r.tier === 'B-curated-community');
const C = rows.filter(r => r.tier === 'C-aggregator');
const handWritten = [...A, ...AB.filter(r => r.tier === 'B-curated-community')];

const norm = s => s.replace(/[`*_]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();

// ---- 1. section vocabulary (H2 headings, hand-written corpus) ----
const h2counter = {};
for (const r of handWritten) for (const h of r.headings) if (h.startsWith('## ')) h2counter[norm(h.slice(3))] = (h2counter[norm(h.slice(3))] || 0) + 1;
const h2Top = Object.entries(h2counter).sort((a, b) => b[1] - a[1]).slice(0, 40);

// ---- 2. section-order archetypes: first 3 H2s ----
const orderCounter = {};
for (const r of handWritten) {
  const h2 = r.headings.filter(h => h.startsWith('## ')).map(h => norm(h.slice(3)));
  if (h2.length === 0) continue;
  const key = h2.slice(0, 3).join(' > ');
  orderCounter[key] = (orderCounter[key] || 0) + 1;
}
const orderTop = Object.entries(orderCounter).sort((a, b) => b[1] - a[1]).slice(0, 15);

// ---- 3. layout archetypes ----
function layout(r) {
  const parts = [];
  if (r.hasReferencesDir) parts.push('references');
  if (r.hasScriptsDir) parts.push('scripts');
  if (r.hasAssetsDir) parts.push('assets');
  return parts.length ? parts.join('+') : 'single-file';
}
const layoutCounter = {};
for (const r of handWritten) layoutCounter[layout(r)] = (layoutCounter[layout(r)] || 0) + 1;
const layoutTop = Object.entries(layoutCounter).sort((a, b) => b[1] - a[1]);

// ---- 4. description archetypes ----
function descKind(d) {
  if (!d) return 'missing';
  const low = d.toLowerCase();
  if (/^(use|invoke|load)\b/.test(low)) return 'imperative-use-verb';
  if (/^[a-z-]+ (is|are|helps|lets|provides)\b/.test(low) || /^[A-Z][a-z]+ (is|are)\b/.test(d)) return 'noun-phrase-capability';
  if (/^(create|build|generate|write|audit|review|convert|analy[sz]e|manage|run|design|implement|debug|test|deploy|optimize|automate|extract|search|help)\b/.test(low)) return 'imperative-verb';
  return 'other';
}
const descKinds = {};
for (const r of handWritten) { const k = descKind(r.description); descKinds[k] = (descKinds[k] || 0) + 1; }

const descHasUseWhen = handWritten.filter(r => /use (?:this skill )?when|use (?:this skill )?if/i.test(r.description)).length;
const descHasTriggerList = handWritten.filter(r => /(?:^|;\s*)(?:when|if) /i.test(r.description) || (r.description.match(/when /gi) || []).length >= 2).length;
const descMentionsExamples = handWritten.filter(r => /e\.g\.|for example|such as|like/i.test(r.description)).length;
const descQuotesUserPhrases = handWritten.filter(r => /"[^"]{3,40}"/.test(r.description) || /'[^']{3,40}'/.test(r.description)).length;

// ---- 5. size bands ----
function band(n) {
  if (n < 500) return '<0.5KB (stub-ish)';
  if (n < 2000) return '0.5-2KB (compact)';
  if (n < 6000) return '2-6KB (standard)';
  if (n < 15000) return '6-15KB (detailed)';
  if (n < 30000) return '15-30KB (large, reference-heavy)';
  return '>30KB (very large)';
}
const sizeBands = {};
for (const r of handWritten) sizeBands[band(r.bodyChars)] = (sizeBands[band(r.bodyChars)] || 0) + 1;

// ---- 6. example descriptions to quote (heuristic best) ----
const scored = handWritten
  .filter(r => r.descriptionChars > 120 && r.descriptionChars <= 1024)
  .map(r => {
    let score = 0;
    if (/use (?:this skill )?when/i.test(r.description)) score += 3;
    score += Math.min(3, (r.description.match(/when /gi) || []).length);
    if (/e\.g\.|such as|for example/i.test(r.description)) score += 1;
    if (r.descriptionChars > 250) score += 1;
    if (r.descriptionChars > 600) score += 1;
    if (r.descriptionChars > 1024) score -= 2;
    return { ...r, score };
  })
  .sort((a, b) => b.score - a.score);

const result = {
  generatedAt: new Date().toISOString(),
  counts: { all: rows.length, official: A.length, handWritten: handWritten.length, aggregator: C.length },
  sectionVocabulary: h2Top,
  sectionOrderArchetypes: orderTop,
  layoutArchetypes: layoutTop,
  descriptionKinds: descKinds,
  descriptionSignals: {
    useWhen: descHasUseWhen, triggerList: descHasTriggerList,
    mentionsExamples: descMentionsExamples, quotesUserPhrases: descQuotesUserPhrases,
    total: handWritten.length
  },
  sizeBands,
  topDescriptions: scored.slice(0, 12).map(r => ({ repo: r.repoId, name: r.name, chars: r.descriptionChars, description: r.description }))
};
fs.writeFileSync(path.join(RAW, 'patterns.json'), JSON.stringify(result, null, 2), 'utf8');

// ---- markdown report ----
let md = `# Skills 写作模式库（从 ${handWritten.length} 个手写 skill 中统计）\n\n`;
md += `> 数据来源：\`02-analysis/raw/skills.json\`（A-official ${A.length} + B-curated ${handWritten.length - A.length}），聚合仓库的 ${C.length} 个批量生成 skill 单独统计，避免污染。\n\n`;
md += `## 1. 章节词汇表（H2 标题词频 Top 40）\n\n| 标题 | 出现次数 | 占比 |\n|---|---:|---:|\n`;
for (const [k, v] of h2Top) md += `| ${k} | ${v} | ${Math.round(v / handWritten.length * 100)}% |\n`;
md += `\n## 2. 章节顺序原型（前 3 个 H2 的组合）\n\n| 骨架 | 次数 |\n|---|---:|\n`;
for (const [k, v] of orderTop) md += `| ${k} | ${v} |\n`;
md += `\n## 3. 目录布局原型\n\n| 布局 | 次数 | 占比 |\n|---|---:|---:|\n`;
for (const [k, v] of layoutTop) md += `| ${k} | ${v} | ${Math.round(v / handWritten.length * 100)}% |\n`;
md += `\n## 4. description 句式类型\n\n| 类型 | 次数 |\n|---|---:|\n`;
for (const [k, v] of Object.entries(descKinds).sort((a, b) => b[1] - a[1])) md += `| ${k} | ${v} |\n`;
md += `\n触发信号覆盖率（手写样本 n=${handWritten.length}）：\n\n`;
md += `- 含 \`Use when / Use if\` 触发句：${descHasUseWhen}（${Math.round(descHasUseWhen / handWritten.length * 100)}%）\n`;
md += `- 含 ≥2 处 when 条件（触发列举）：${descHasTriggerList}（${Math.round(descHasTriggerList / handWritten.length * 100)}%）\n`;
md += `- 含举例（e.g./such as/for example）：${descMentionsExamples}（${Math.round(descMentionsExamples / handWritten.length * 100)}%）\n`;
md += `- 直接引用用户原话：${descQuotesUserPhrases}（${Math.round(descQuotesUserPhrases / handWritten.length * 100)}%）\n`;
md += `\n## 5. 正文体量分布（手写样本）\n\n| 区间 | 数量 |\n|---|---:|\n`;
for (const [k, v] of Object.entries(sizeBands)) md += `| ${k} | ${v} |\n`;
md += `\n## 6. 高分 description 实例（可直接仿写）\n\n`;
for (const t of result.topDescriptions) {
  md += `### \`${t.name}\`（${t.repo}，${t.chars} 字符）\n\n> ${t.description.replace(/\s+/g, ' ').slice(0, 900)}\n\n`;
}
fs.writeFileSync(path.join(REP, 'pattern-library.md'), md, 'utf8');
console.log('patterns.json + pattern-library.md written');
console.log(JSON.stringify({ layoutTop, descKinds, descSignals: result.descriptionSignals, sizeBands, topH2: h2Top.slice(0, 12) }, null, 1));
