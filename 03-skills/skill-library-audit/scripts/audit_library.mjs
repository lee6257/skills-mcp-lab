#!/usr/bin/env node
// audit_library.mjs — 批量体检一个技能库（零依赖，Node >= 18）
// 用法:
//   node audit_library.mjs <库根目录> [--json out.json] [--md out.md] [--top 20] [--quiet]
// 输出: 终端摘要；可选 JSON / Markdown 报告
// 退出码: 0 全部通过；1 存在 P0；2 参数错误
import fs from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
const arg = (k, d = '') => { const i = argv.indexOf('--' + k); return i >= 0 ? (argv[i + 1] || '') : d; };
const root = path.resolve(argv.find(a => !a.startsWith('--')) || '.');
const topN = Number(arg('top', '20'));
const quiet = argv.includes('--quiet');
if (!fs.existsSync(root)) { console.error('目录不存在: ' + root); process.exit(2); }

const SKIP = new Set(['.git', 'node_modules', 'dist', 'build', '.venv', 'venv', '__pycache__', 'target', 'vendor', '.next']);
const HOST_KEYS = new Set(['disable-model-invocation', 'argument-hint', 'user-invocable', 'version', 'requires']);
const STD_KEYS = new Set(['name', 'description', 'license', 'allowed-tools', 'allowed_tools', 'metadata', 'compatibility']);

function walk(d, acc = []) {
  let ents; try { ents = fs.readdirSync(d, { withFileTypes: true }); } catch { return acc; }
  for (const e of ents) {
    if (e.isDirectory()) { if (!SKIP.has(e.name)) walk(path.join(d, e.name), acc); }
    else if (e.name.toLowerCase() === 'skill.md') acc.push(path.join(d, e.name));
  }
  return acc;
}

function parseFm(text) {
  if (!text.startsWith('---')) return null;
  const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);
  if (!m) return null;
  const map = {}; const lines = m[1].split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim() || /^\s/.test(line) || line.trim().startsWith('#')) continue;
    const idx = line.indexOf(':');
    if (idx <= 0) continue;
    const k = line.slice(0, idx).trim();
    let v = line.slice(idx + 1).trim();
    if (/^[|>][+-]?$/.test(v)) {
      const buf = []; let j = i + 1;
      while (j < lines.length && (/^\s+/.test(lines[j]) || lines[j].trim() === '')) { buf.push(lines[j].trim()); j++; }
      v = buf.join(' ').trim(); i = j - 1;
    }
    map[k] = v.replace(/^["']|["']$/g, '');
  }
  return { map, body: text.slice(m[0].length) };
}

const TRIGGER = /(use (this skill )?(when|if)|when (the )?user|when |if |何时|当.*时)/i;
const checks = {
  fm: { level: 'P0', desc: 'frontmatter 缺失或不以 --- 开头' },
  name: { level: 'P0', desc: 'name 缺失/非 kebab-case/与目录不一致' },
  descMissing: { level: 'P0', desc: 'description 缺失' },
  descLen: { level: 'P0', desc: 'description 超过 1024 字符或少于 60 字符' },
  descAngle: { level: 'P0', desc: 'description 含 < 或 >' },
  descTrigger: { level: 'P1', desc: 'description 无触发条件（Use when / 当…时）' },
  fmUnknown: { level: 'P1', desc: 'frontmatter 含非标准键' },
  stub: { level: 'P1', desc: '正文 < 400 字符（占位）' },
  huge: { level: 'P2', desc: '正文 > 30KB（建议拆 references/scripts）' },
  noBoundary: { level: 'P3', desc: '无「何时不要用」负向边界（建议级，不计入结论）' },
  unlinked: { level: 'P2', desc: '有 references/scripts/assets 但正文未引用' },
  refMissing: { level: 'P2', desc: '行内引用的 references/assets 文件不存在（需人工确认是否为示例路径）' },
  todo: { level: 'P2', desc: '正文含未完成占位标记' },
  readme: { level: 'P2', desc: 'skill 目录内含 README.md' },
  bom: { level: 'P1', desc: '文件带 UTF-8 BOM' }
};

const files = walk(root);
const rows = [];
for (const f of files) {
  const dir = path.dirname(f);
  const rel = path.relative(root, f).replace(/\\/g, '/');
  let text = ''; try { text = fs.readFileSync(f, 'utf8'); } catch { continue; }
  const issues = [];
  const add = (k, extra = '') => issues.push({ code: k, level: checks[k].level, msg: checks[k].desc + (extra ? `（${extra}）` : '') });

  if (text.charCodeAt(0) === 0xFEFF) add('bom');
  const fm = parseFm(text);
  const dirName = path.basename(dir);
  if (!fm) add('fm');
  let body = '', desc = '';
  if (fm) {
    body = fm.body;
    const name = fm.map.name || '';
    desc = fm.map.description || '';
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name) || name.length > 64) add('name', name || '空');
    else if (name !== dirName) add('name', `name=${name} ≠ dir=${dirName}`);
    if (!desc) add('descMissing');
    else {
      if (desc.length > 1024 || desc.length < 60) add('descLen', `${desc.length} 字符`);
      if (/[<>]/.test(desc)) add('descAngle');
      if (!TRIGGER.test(desc)) add('descTrigger');
    }
    const extra = Object.keys(fm.map).filter(k => !STD_KEYS.has(k) && !HOST_KEYS.has(k));
    if (extra.length) add('fmUnknown', extra.join(','));
  }
  const noCode = body.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]{1,200}`/g, '');
  if (body && body.trim().length < 400) add('stub', `${body.trim().length} 字符`);
  if (body.length > 30000) add('huge', `${Math.round(body.length / 1024)}KB`);
  if (body && !/(when not to use|don'?t use|not for|何时不要|不适用|不用于)/i.test(body)) add('noBoundary');
  if (/\b(TODO|TBD|FIXME)\b|待补充|待填写/.test(noCode)) add('todo');

  const hasSub = fs.existsSync(path.join(dir, 'references')) || fs.existsSync(path.join(dir, 'scripts')) || fs.existsSync(path.join(dir, 'assets'));
  const prose = body.replace(/```[\s\S]*?```/g, '');
  const inlineRefs = new Set();
  for (const m of prose.matchAll(/`([^`\n]{1,200})`/g)) if (/^(?:references|assets)\//.test(m[1].trim())) inlineRefs.add(m[1].trim());
  for (const m of prose.matchAll(/\]\(([^)\s]+)\)/g)) if (/^(?:references|assets)\//.test(m[1])) inlineRefs.add(m[1]);
  if (hasSub && inlineRefs.size === 0) add('unlinked');
  const missingRefs = [];
  for (const r of inlineRefs) {
    if (/(?:xxx|yyy|X{2,}|<|\.\.\.|\{\{|\*)/i.test(r)) continue; // 占位/通配符不算缺失
    if (r.endsWith('/')) continue; // 目录引用
    if (fs.existsSync(path.join(dir, r))) continue;
    let up = path.dirname(dir), found = false;
    for (let i = 0; i < 4 && !found; i++) { if (fs.existsSync(path.join(up, r))) found = true; up = path.dirname(up); }
    if (!found) { add('refMissing', r); missingRefs.push(r); }
  }
  try {
    if (fs.readdirSync(dir).some(n => /^readme(\.md)?$/i.test(n))) add('readme');
  } catch {}

  const p0 = issues.filter(i => i.level === 'P0').length;
  const p1 = issues.filter(i => i.level === 'P1').length;
  const p2 = issues.filter(i => i.level === 'P2').length;
  const p3 = issues.filter(i => i.level === 'P3').length;
  const score = Math.max(0, 100 - p0 * 30 - p1 * 8 - p2 * 3);
  rows.push({
    relPath: rel, repo: rel.split('/')[0], name: fm?.map.name || dirName,
    descChars: desc.length, bodyChars: body.length, files: (() => { try { return fs.readdirSync(dir).length; } catch { return 0; } })(),
    layout: [fs.existsSync(path.join(dir, 'references')) && 'references', fs.existsSync(path.join(dir, 'scripts')) && 'scripts', fs.existsSync(path.join(dir, 'assets')) && 'assets'].filter(Boolean).join('+') || 'single-file',
    issues: issues.map(i => i.code), missingRefs, p0, p1, p2, p3, score,
    verdict: p0 ? '重写' : p1 ? '返工' : p2 ? '小修' : '通过'
  });
}

// ---- aggregate ----
const byRepo = {};
for (const r of rows) (byRepo[r.repo] ||= []).push(r);
const issueFreq = {};
for (const r of rows) for (const c of r.issues) issueFreq[c] = (issueFreq[c] || 0) + 1;
const verdicts = {};
for (const r of rows) verdicts[r.verdict] = (verdicts[r.verdict] || 0) + 1;
const worst = [...rows].sort((a, b) => a.score - b.score || b.issues.length - a.issues.length).slice(0, topN);
const perfect = rows.filter(r => r.p0 + r.p1 + r.p2 === 0).length; // P3 建议级不算缺陷

const summary = {
  generatedAt: new Date().toISOString(),
  root, skills: rows.length,
  perfect, perfectRate: rows.length ? +(perfect / rows.length).toFixed(3) : 0,
  verdicts, issueFreq,
  byRepo: Object.fromEntries(Object.entries(byRepo).map(([k, v]) => [k, { skills: v.length, avgScore: Math.round(v.reduce((a, x) => a + x.score, 0) / v.length), p0: v.reduce((a, x) => a + x.p0, 0), clean: v.filter(x => x.issues.length === 0).length }])),
  worst
};

const jsonOut = arg('json', '');
if (jsonOut) fs.writeFileSync(path.resolve(jsonOut), JSON.stringify({ summary, rows }, null, 1), 'utf8');

const mdOut = arg('md', '');
if (mdOut) {
  const L = [];
  L.push('# 技能库批量体检报告', '');
  L.push(`> 库根目录：\`${root}\`｜技能数：**${rows.length}**｜生成时间：${summary.generatedAt}`, '');
  L.push('## 1. 总览', '', '| 指标 | 值 |', '|---|---|');
  L.push(`| 技能数 | ${rows.length} |`);
  L.push(`| 零缺陷 | ${perfect}（${(summary.perfectRate * 100).toFixed(1)}%） |`);
  L.push(`| 通过 / 小修 / 返工 / 重写 | ${verdicts['通过'] || 0} / ${verdicts['小修'] || 0} / ${verdicts['返工'] || 0} / ${verdicts['重写'] || 0} |`, '');
  L.push('## 2. 缺陷分布（按检查项）', '', '> P3 = 建议级（不参与结论与评分）。' + String.fromCharCode(10) + '', '| 检查项 | 级别 | 命中数 | 占技能数 | 说明 |', '|---|---:|---:|---:|---|');
  for (const [code, n] of Object.entries(issueFreq).sort((a, b) => b[1] - a[1])) {
    L.push(`| \`${code}\` | ${checks[code]?.level || '-'} | ${n} | ${(n / rows.length * 100).toFixed(1)}% | ${checks[code]?.desc || ''} |`);
  }
  L.push('', '## 3. 按仓库汇总（按平均分倒序）', '', '| 仓库 | 技能数 | 平均分 | P0 数 | 零缺陷数 |', '|---|---:|---:|---:|---:|');
  for (const [k, v] of Object.entries(summary.byRepo).sort((a, b) => b[1].avgScore - a[1].avgScore)) {
    L.push(`| ${k} | ${v.skills} | ${v.avgScore} | ${v.p0} | ${v.clean} |`);
  }
  L.push('', `## 4. 待修优先级 Top ${worst.length}`, '', '| # | skill | 分数 | 结论 | 缺陷 |', '|---:|---|---:|---|---|');
  worst.forEach((r, i) => L.push(`| ${i + 1} | \`${r.name}\` | ${r.score} | ${r.verdict} | ${r.issues.join(', ')} |`));
  L.push('', '## 5. 修复建议（按普遍性排序）', '');
  const topIssues = Object.entries(issueFreq).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const advice = {
    descTrigger: '给 description 补触发条件：一段「做什么」+ 3–6 条「Use when/当…时」；这是触发率的唯一来源。',
    noBoundary: '补「何时不要使用」的负向边界，并写明替代技能名，降低误触发。',
    fmUnknown: '把宿主专有字段移出 SKILL.md（放进插件清单/宿主配置），或确认目标宿主支持后再保留。',
    huge: '正文超过 30KB：把可执行逻辑下沉到 scripts/，把长表格/字段表下沉到 references/，主文件只留判定与索引。',
    stub: '正文过短：补判定规则、每步验证点与失败恢复；占位 skill 会污染触发。',
    unlinked: '存在 references/scripts/assets 却没有在正文用行内代码或链接引用；agent 不会主动去读。',
    descLen: '把 description 压到 60–1024 字符；超长会被宿主截断，触发词丢失。',
    readme: '删除 skill 目录内的 README.md，说明并入 SKILL.md 或 references/。',
    todo: '清理 TODO/TBD 占位标记后再发布。',
    bom: '保存为无 BOM 的 UTF-8，否则 frontmatter 解析可能失败。'
  };
  topIssues.forEach(([code, n], i) => {
    L.push(`${i + 1}. **\`${code}\`（${n} 个，${(n / rows.length * 100).toFixed(1)}%）** — ${advice[code] || checks[code]?.desc || ''}`);
  });
  L.push('', '## 6. 复检方式', '', '```bash', `node ${path.basename(process.argv[1])} "${root}" --json audit-before.json --md report.md`, '# 修复后重跑，按 category 比较 issueFreq 与 verdicts 的差值', '```', '');
  fs.writeFileSync(path.resolve(mdOut), L.join('\n'), 'utf8');
}

if (!quiet) {
  console.log(`扫描 ${rows.length} 个 skill（${Object.keys(byRepo).length} 个来源目录）`);
  console.log(`零缺陷 ${perfect}（${(summary.perfectRate * 100).toFixed(1)}%）；结论分布 ${JSON.stringify(verdicts)}`);
  console.log('缺陷 Top 8：');
  for (const [code, n] of Object.entries(issueFreq).sort((a, b) => b[1] - a[1]).slice(0, 8)) {
    console.log(`  ${code.padEnd(14)} ${String(n).padStart(5)}  ${checks[code]?.level || ''}  ${checks[code]?.desc || ''}`);
  }
  if (jsonOut) console.log('JSON -> ' + jsonOut);
  if (mdOut) console.log('Markdown -> ' + mdOut);
}
process.exit(rows.some(r => r.p0 > 0) ? 1 : 0);



