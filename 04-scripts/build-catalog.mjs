// Builds browsable catalogs from the raw analysis: 05-reports/catalog-skills.md + .csv
import fs from 'node:fs';
import path from 'node:path';

const ROOT = 'C:/AI_Project/workspace/ai基础知识理解/skills-mcp-lab';
const RAW = path.join(ROOT, '02-analysis', 'raw');
const REP = path.join(ROOT, '05-reports');
fs.mkdirSync(REP, { recursive: true });

const skills = JSON.parse(fs.readFileSync(path.join(RAW, 'skills.json'), 'utf8'));
const clip = (s, n) => (s || '').replace(/\s+/g, ' ').replace(/\|/g, '\\|').slice(0, n);

// CSV (all rows)
const csv = ['repoId,tier,name,descriptionChars,bodyChars,estTokens,files,layout,description'];
for (const s of skills) {
  const layout = [s.hasScriptsDir && 'scripts', s.hasReferencesDir && 'references', s.hasAssetsDir && 'assets'].filter(Boolean).join('+') || 'single-file';
  csv.push([s.repoId, s.tier, s.name, s.descriptionChars, s.bodyChars, s.estTokens, s.dirFiles, layout, `"${(s.description || '').replace(/"/g, '""')}"`].join(','));
}
fs.writeFileSync(path.join(REP, 'catalog-skills.csv'), '\ufeff' + csv.join('\n'), 'utf8');

const order = ['A-official', 'B-curated-community', 'C-aggregator', 'D-late-arrival'];
const byTier = {};
for (const s of skills) (byTier[s.tier] ||= []).push(s);

let md = `# Skills 语料目录（自动生成）\n\n> 由 \`04-scripts/build-catalog.mjs\` 从 \`02-analysis/raw/skills.json\` 生成。\n> 排序：官方/企业 → 社区精选 → 聚合/生成。字段含义：desc=description 字符数，body=正文 KB，layout=附加目录结构。\n\n`;

for (const tier of order) {
  const list = byTier[tier];
  if (!list) continue;
  md += `## ${tier}（${list.length} 个）\n\n`;
  const byRepo = {};
  for (const s of list) (byRepo[s.repoId] ||= []).push(s);
  for (const [repo, arr] of Object.entries(byRepo)) {
    md += `### ${repo} — ${arr.length} 个 skills（${arr[0].role}）\n\n`;
    if (tier === 'C-aggregator' && arr.length > 40) {
      md += `> 共 ${arr.length} 个，多为模板化/批量生成内容；此处仅列前 15 个示例，全量见 CSV。\n\n`;
    }
    const show = tier === 'C-aggregator' && arr.length > 40 ? arr.slice(0, 15) : arr;
    md += `| skill | desc | body | 布局 | description（前 110 字） |\n|---|---:|---:|---|---|\n`;
    for (const s of show.sort((a, b) => a.name.localeCompare(b.name))) {
      const layout = [s.hasScriptsDir && 'scripts', s.hasReferencesDir && 'references', s.hasAssetsDir && 'assets'].filter(Boolean).join('+') || '—';
      md += `| \`${s.name}\` | ${s.descriptionChars} | ${(s.bodyChars / 1024).toFixed(1)}KB | ${layout} | ${clip(s.description, 110)} |\n`;
    }
    md += '\n';
  }
}
fs.writeFileSync(path.join(REP, 'catalog-skills.md'), md, 'utf8');
console.log(`catalog-skills.md: ${md.length} chars; rows: ${skills.length}`);

