// Structural analyzer for the Skills corpus (v2: tier-aware).
// Walks 01-corpus, finds every SKILL.md, parses frontmatter + body, extracts layout and
// writing-pattern metrics, stratified by source tier. Emits 02-analysis/raw/skills.json.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = 'C:/AI_Project/workspace/ai基础知识理解/skills-mcp-lab';
const CORPUS = path.join(ROOT, '01-corpus');
const OUT = path.join(ROOT, '02-analysis', 'raw');
fs.mkdirSync(OUT, { recursive: true });

// repoId -> {tier, role}
const REPO_TIER = {
  'anthropics-skills': { tier: 'A-official', role: 'first-party reference library' },
  'aws-apex-skills': { tier: 'A-official', role: 'enterprise sample library' },
  'obra-superpowers': { tier: 'B-curated-community', role: 'workflow methodology library' },
  'github-awesome-copilot': { tier: 'A-official', role: 'host-vendor prompt/skill collection' },
  'wshobson-agents': { tier: 'B-curated-community', role: 'domain agent/skill collection' },
  'contains-studio-agents': { tier: 'B-curated-community', role: 'agency-style agent definitions' },
  'composio-awesome-claude-skills': { tier: 'C-aggregator', role: 'index + mirrored official skills' },
  'vivy-yi-awesome-skills': { tier: 'C-aggregator', role: 'index' },
  'travisvn-awesome-claude-skills': { tier: 'C-aggregator', role: 'index' },
  'itgoyo-awesome-claude-code-skills': { tier: 'C-aggregator', role: 'index' },
  'punkpeye-awesome-mcp-servers': { tier: 'C-aggregator', role: 'index' },
  'appcypher-awesome-mcp-servers': { tier: 'C-aggregator', role: 'index' },
  'wong2-awesome-mcp-servers': { tier: 'C-aggregator', role: 'index' },
  'mcp-servers': { tier: 'A-official', role: 'reference servers (repo-local skills)' },
  'microsoft-mcp': { tier: 'A-official', role: 'production servers (repo-local skills)' },
  'mcp-python-sdk': { tier: 'A-official', role: 'sdk (examples)' },
  'mcp-spec': { tier: 'A-official', role: 'protocol spec' },
  'voltagent-awesome-agent-skills': { tier: 'C-aggregator', role: 'index' }
};
function classify(repoId) {
  return REPO_TIER[repoId] || { tier: 'D-late-arrival', role: 'analysis snapshot 之后入库，不参与 A/B/C 统计' };
}

const SKIP_DIRS = new Set(['.git', 'node_modules', 'dist', 'build', '.next', '.venv', 'venv', '__pycache__', '.idea', '.vscode', 'target']);
function walk(dir, acc = []) {
  let ents;
  try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch { return acc; }
  for (const e of ents) {
    if (e.isDirectory()) {
      if (SKIP_DIRS.has(e.name)) continue;
      walk(path.join(dir, e.name), acc);
    } else if (e.isFile()) acc.push(path.join(dir, e.name));
  }
  return acc;
}

const allFiles = walk(CORPUS);
const skillFiles = allFiles.filter(f => path.basename(f).toLowerCase() === 'skill.md');
console.log(`scan: ${allFiles.length} files, ${skillFiles.length} SKILL.md`);

function parseFrontmatter(text) {
  const res = { raw: '', keys: [], get: {}, nestedKeys: [] };
  const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);
  if (!m) return res;
  res.raw = m[1];
  for (const line of res.raw.split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const indented = /^\s/.test(line);
    const idx = line.indexOf(':');
    if (idx <= 0) continue;
    const k = line.slice(0, idx).trim();
    const v = line.slice(idx + 1).trim();
    if (indented) { res.nestedKeys.push(k); continue; }
    res.keys.push(k);
    res.get[k] = v.replace(/^["']|["']$/g, '');
  }
  return res;
}

const TRIGGER_CUES = [/use (?:this skill )?when/i, /use (?:this skill )?if/i, /when (?:the )?user/i, /\btriggers?\b/i, /\bMUST use\b/i, /任何.*时/];
const SECTION_PROBES = {
  whenToUse: [/^##+\s*when\s*(?:to|should)/im, /^##+\s*when\s*to\s*use/im, /^##+\s*使用场景/m, /^##+\s*何时/m],
  quickStart: [/^##+\s*(?:quick\s*start|getting\s*started|start\s*here|setup|prerequisites)/im, /^##+\s*(?:快速开始|准备)/m],
  workflow: [/^##+\s*(?:workflow|process|procedure|steps|how\s*to|core\s*(?:process|loop))/im, /^##+\s*(?:工作流|流程|步骤|核心)/m],
  examples: [/^##+\s*(?:examples?|usage|sample)/im, /^##+\s*示例/m],
  checklist: [/^##+\s*(?:checklist|quality\s*bar|acceptance|verification)/im, /^##+\s*检查清单/m],
  troubleshooting: [/^##+\s*(?:troubleshoot|common\s*(?:errors?|mistakes|issues)|pitfalls|faq|error\s*handling|anti-?pattern)/im, /^##+\s*(?:常见错误|排错)/m],
  output: [/^##+\s*(?:output|deliverable|result|report\s*format)/im, /^##+\s*(?:输出|交付)/m],
  resources: [/^##+\s*(?:resources?|references?|supporting\s*files)/im],
  scripts: [/^##+\s*(?:scripts?|utilities|tooling)/im],
  tools: [/^##+\s*(?:tools?|available\s*tools|tool\s*discovery)/im],
  rules: [/^##+\s*(?:rules?|constraints?|guardrails?|requirements?|principles?|red\s*flags?)/im, /^##+\s*(?:规则|约束|原则)/m],
  safety: [/^##+\s*(?:safety|security|permissions?|destructive)/im],
  overview: [/^##+\s*(?:overview|introduction|summary|what\s*this)/im]
};

const rows = [];
for (const file of skillFiles) {
  const rel = path.relative(CORPUS, file).replace(/\\/g, '/');
  const seg = rel.split('/');
  const dir = path.dirname(file);
  let text = '';
  try { text = fs.readFileSync(file, 'utf8'); } catch { continue; }
  const fm = parseFrontmatter(text);
  const body = text.replace(/^---\r?\n[\s\S]*?\r?\n---/, '').trim();
  const { tier, role } = classify(seg[1] || seg[0]);

  let flat = [];
  try { flat = fs.readdirSync(dir, { withFileTypes: true }).filter(d => d.name !== '.git'); } catch {}
  const topDirs = flat.filter(d => d.isDirectory()).map(d => d.name);
  const topFiles = flat.filter(d => d.isFile()).map(d => d.name);
  let dirBytes = 0, dirFiles = 0;
  for (const f of walk(dir)) { try { dirBytes += fs.statSync(f).size; dirFiles++; } catch {} }

  const desc = fm.get.description || '';
  const name = fm.get.name || path.basename(dir);
  const headings = [...body.matchAll(/^(#{1,4})\s+(.+)$/gm)].map(m => ({ level: m[1].length, text: m[2].trim() }));
  const sections = Object.fromEntries(Object.entries(SECTION_PROBES).map(([k, pats]) => [k, pats.some(p => p.test(body))]));
  const requiresMCP = /mcp/i.test(fm.raw) && /requires/i.test(fm.keys.join(','));

  rows.push({
    repoId: seg[1] || seg[0], tier, role,
    relPath: rel, skillDir: path.basename(dir),
    name,
    nameIsKebab: /^[a-z0-9]+(-[a-z0-9]+)*$/.test(name),
    nameLen: name.length,
    frontmatterKeys: fm.keys,
    frontmatterNestedKeys: [...new Set(fm.nestedKeys)],
    hasNoFrontmatter: fm.keys.length === 0,
    description: desc,
    descriptionChars: desc.length,
    descriptionHasWhen: /when|if|何时|场景/i.test(desc),
    descriptionHasUseWhen: /use (this skill )?when|use (this skill )?if/i.test(desc),
    descriptionStartsWithVerb: /^(?:use|create|build|generate|audit|analy[sz]e|review|convert|extract|manage|help|guide|run|write|design|implement|debug|test|deploy|optimize|monitor|automate|search|fetch|turn|make)/i.test(desc),
    descriptionTriggerCues: TRIGGER_CUES.reduce((n, re) => n + (re.test(desc) ? 1 : 0), 0),
    requiresMCP,
    allowedTools: fm.get['allowed-tools'] || fm.get['allowed_tools'] || '',
    bodyChars: body.length, bodyLines: body ? body.split(/\r?\n/).length : 0,
    estTokens: Math.round(text.length / 4),
    h2: headings.filter(h => h.level === 2).length,
    h3: headings.filter(h => h.level === 3).length,
    headings: headings.slice(0, 30).map(h => `${'#'.repeat(h.level)} ${h.text}`),
    codeFences: Math.floor((body.match(/^```/gm) || []).length / 2),
    tables: (body.match(/^\|.*\|$/gm) || []).length,
    listItems: (body.match(/^\s*(?:[-*+]|\d+\.)\s+/gm) || []).length,
    hasScriptsDir: topDirs.some(d => /^(scripts?|bin|tools|src)$/i.test(d)),
    hasReferencesDir: topDirs.some(d => /^(references?|docs?|resources?)$/i.test(d)),
    hasAssetsDir: topDirs.some(d => /^(assets?|templates?|data|examples?|fixtures?)$/i.test(d)),
    topDirs, topFiles, dirFiles, dirBytes,
    sections,
    mentionsRefFiles: /(?:references|scripts|assets)\//.test(body),
    imperativeCount: (body.match(/\b(?:Always|Never|MUST|DO NOT|Do not|must|should)\b/g) || []).length,
    hasRedFlags: /red\s*flag|违反|do not skip|must not/i.test(body),
    isStub: body.length < 400
  });
}

fs.writeFileSync(path.join(OUT, 'skills.json'), JSON.stringify(rows, null, 1), 'utf8');

const q = (arr, p) => { const a = [...arr].sort((x, y) => x - y); return a[Math.floor((a.length - 1) * p)] ?? 0; };
const dist = arr => arr.length ? { n: arr.length, min: Math.min(...arr), p25: q(arr, .25), median: q(arr, .5), p75: q(arr, .75), p90: q(arr, .9), max: Math.max(...arr), mean: Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) } : null;
const freq = arr => { const m = {}; for (const x of arr) m[x] = (m[x] || 0) + 1; return Object.fromEntries(Object.entries(m).sort((a, b) => b[1] - a[1])); };

function stratify(subset) {
  const d = subset.map(r => r.descriptionChars).filter(n => n > 0);
  const b = subset.map(r => r.bodyChars);
  return {
    count: subset.length,
    repos: freq(subset.map(r => r.repoId)),
    descriptionChars: dist(d),
    bodyChars: dist(b),
    frontmatterKeys: freq(subset.flatMap(r => r.frontmatterKeys)),
    sectionFrequency: Object.fromEntries(Object.keys(SECTION_PROBES).map(k => [k, subset.filter(r => r.sections[k]).length])),
    layout: {
      scriptsDir: subset.filter(r => r.hasScriptsDir).length,
      referencesDir: subset.filter(r => r.hasReferencesDir).length,
      assetsDir: subset.filter(r => r.hasAssetsDir).length,
      singleFileSkill: subset.filter(r => r.dirFiles <= 1).length
    },
    kebabNameRatio: +(subset.filter(r => r.nameIsKebab).length / (subset.length || 1)).toFixed(2),
    useWhenRatio: +(subset.filter(r => r.descriptionHasUseWhen).length / (subset.length || 1)).toFixed(2),
    verbStartRatio: +(subset.filter(r => r.descriptionStartsWithVerb).length / (subset.length || 1)).toFixed(2),
    requiresMCP: subset.filter(r => r.requiresMCP).length,
    stubs: subset.filter(r => r.isStub).length,
    withCodeFences: subset.filter(r => r.codeFences > 0).length
  };
}

const byTier = {};
for (const tier of [...new Set(rows.map(r => r.tier))]) byTier[tier] = stratify(rows.filter(r => r.tier === tier));

const summary = {
  generatedAt: new Date().toISOString(),
  skillCount: rows.length,
  reposWithSkills: Object.keys(freq(rows.map(r => r.repoId))).length,
  repoSkillCounts: freq(rows.map(r => r.repoId)),
  all: stratify(rows),
  byTier
};
fs.writeFileSync(path.join(OUT, 'skills-summary.json'), JSON.stringify(summary, null, 2), 'utf8');
console.log(JSON.stringify({ skillCount: summary.skillCount, repoSkillCounts: summary.repoSkillCounts, tiers: Object.fromEntries(Object.entries(byTier).map(([k, v]) => [k, v.count])) }, null, 2));
console.log('--- A-official detail ---');
console.log(JSON.stringify({ desc: byTier['A-official']?.descriptionChars, body: byTier['A-official']?.bodyChars, sections: byTier['A-official']?.sectionFrequency, layout: byTier['A-official']?.layout, fm: byTier['A-official']?.frontmatterKeys }, null, 1));

