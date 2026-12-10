// 生成体检报告用的按来源汇总表（Markdown）
import fs from 'node:fs';
const d = JSON.parse(fs.readFileSync('05-reports/audit-corpus.json', 'utf8'));
const byRepo = {};
for (const r of d.rows) {
  const k = r.relPath.split('/').slice(0, 2).join('/');
  (byRepo[k] ||= []).push(r);
}
const rows = Object.entries(byRepo)
  .sort((a, b) => b[1].length - a[1].length)
  .map(([k, v]) => ({
    repo: k, n: v.length,
    clean: v.filter(x => x.p0 + x.p1 + x.p2 === 0).length,
    p0: v.filter(x => x.p0 > 0).length,
    noTrigger: v.filter(x => x.issues.includes('descTrigger')).length,
    avg: Math.round(v.reduce((a, x) => a + x.score, 0) / v.length)
  }));
const L = ['| 来源 | 技能数 | 零缺陷 | P0 | 缺触发句 | 平均分 |', '|---|---:|---:|---:|---:|---:|'];
for (const r of rows) L.push(`| \`${r.repo}\` | ${r.n} | ${r.clean} | ${r.p0} | ${r.noTrigger} | ${r.avg} |`);
console.log(L.join('\n'));
console.log('\nTOTAL skills:', d.rows.length);
