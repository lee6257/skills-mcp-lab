#!/usr/bin/env node
// validate_skill.mjs — 校验一个 skill 目录是否符合 Agent Skills 约定（零依赖，Node >= 18）
// 用法:
//   node validate_skill.mjs <skill-dir> [--json] [--quiet]
// 退出码: 0 = 通过（可能有 warning），1 = 有 error
//
// 规则来源: anthropics/skills 的 skill-creator + quick_validate.py、agentskills.io 规范、
// 以及 aws-apex-skills / obra-superpowers 的工程实践（见 references/evidence.md）。

import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const jsonOut = args.includes('--json');
const quiet = args.includes('--quiet');
const target = args.find(a => !a.startsWith('--'));

if (!target) {
  console.error('用法: node validate_skill.mjs <skill-dir> [--json]');
  process.exit(2);
}
const dir = path.resolve(target);
const problems = []; // {level:'error'|'warn'|'info', code, msg}
const add = (level, code, msg) => problems.push({ level, code, msg });

// ---------- helpers ----------
function readFrontmatter(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text);
  if (!m) return null;
  const body = m[1];
  const map = {};
  const lines = body.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith('#') || /^\s/.test(line)) continue;
    const idx = line.indexOf(':');
    if (idx <= 0) continue;
    const key = line.slice(0, idx).trim();
    let val = line.slice(idx + 1).trim();
    // 块标量 (| 或 >)：收集后续缩进行
    if (/^[|>][+-]?$/.test(val)) {
      const buf = [];
      let j = i + 1;
      while (j < lines.length && (/^\s+/.test(lines[j]) || lines[j].trim() === '')) { buf.push(lines[j].trim()); j++; }
      val = buf.join(' ').trim();
      i = j - 1;
    }
    map[key] = val.replace(/^["']|["']$/g, '');
  }
  return { map, body: text.slice(m[0].length), raw: body };
}

function walkFiles(d, acc = []) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.name === '.git' || e.name === 'node_modules') continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) walkFiles(p, acc);
    else acc.push(p);
  }
  return acc;
}

// ---------- run ----------
if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) {
  console.error(`不是目录: ${dir}`); process.exit(2);
}

const entries = fs.readdirSync(dir, { withFileTypes: true });
const skillMdEntry = entries.find(e => e.isFile() && e.name === 'SKILL.md');
const caseVariants = entries.filter(e => e.isFile() && e.name.toLowerCase() === 'skill.md' && e.name !== 'SKILL.md');

let fm = null, body = '', text = '';
if (!skillMdEntry) {
  if (caseVariants.length) add('error', 'SKILLMD-CASE', `文件名大小写错误: 发现 ${caseVariants[0].name}，必须是全大写 SKILL.md`);
  else add('error', 'SKILLMD-MISSING', '缺少 SKILL.md（skill 的唯一必需文件）');
} else {
  text = fs.readFileSync(path.join(dir, 'SKILL.md'), 'utf8');
  if (text.charCodeAt(0) === 0xFEFF) add('error', 'BOM', 'SKILL.md 带 UTF-8 BOM：frontmatter 可能无法解析（应保存为无 BOM 的 UTF-8）');
  if (!text.startsWith('---')) add('error', 'FM-FIRST-CHAR', `SKILL.md 第 1 个字符必须是 ---（当前是 ${JSON.stringify(text.slice(0, 12))}）`);
  fm = readFrontmatter(text);
  if (!fm) add('error', 'FM-MISSING', 'SKILL.md 未以 YAML frontmatter 开头（必须第 1 行是 ---）');
  else { body = fm.body; }
}

const dirName = path.basename(dir);
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(dirName)) {
  add('warn', 'DIRNAME', `目录名建议使用 kebab-case（全小写+连字符），当前: ${dirName}`);
}

if (fm) {
  const name = fm.map.name;
  const desc = fm.map.description;

  if (!name) add('error', 'NAME-MISSING', 'frontmatter 缺少 name');
  else {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) add('error', 'NAME-FORMAT', `name 必须是 kebab-case（小写字母/数字/连字符），当前: ${name}`);
    if (name.length > 64) add('error', 'NAME-LEN', `name 过长（${name.length} > 64）`);
    if (name !== dirName) add('warn', 'NAME-DIR', `name 与目录名不一致: name=${name}, dir=${dirName}（宿主按目录加载时容易混淆）`);
  }

  if (!desc) add('error', 'DESC-MISSING', 'frontmatter 缺少 description（这是唯一的触发机制）');
  else {
    if (desc.length > 1024) add('error', 'DESC-LEN', `description 超长: ${desc.length} > 1024 字符（宿主会截断，触发词丢失）`);
    if (desc.length < 60) add('error', 'DESC-SHORT', `description 太短: ${desc.length} 字符，不足以让模型判断何时触发`);
    if (/[<>]/.test(desc)) add('error', 'DESC-ANGLE', 'description 含 < 或 > 字符：官方校验会拒绝（不得使用尖括号）');
    if (!/(use (this skill )?(when|if)|when (the )?user|when |if |何时|当.*时)/i.test(desc)) {
      add('warn', 'DESC-TRIGGER', 'description 未包含触发条件（建议 "Use when ..." / "当用户…时使用"），模型可能不会加载此 skill');
    }
    if (!/[a-zA-Z]{3,}/.test(desc)) add('warn', 'DESC-LANG', 'description 无英文触发词，跨语言宿主可能匹配不到');
  }

  const ALLOWED_KEYS = ['name', 'description', 'license', 'allowed-tools', 'allowed_tools', 'metadata', 'compatibility'];
  const HOST_KEYS = ['disable-model-invocation', 'argument-hint', 'user-invocable', 'version', 'requires'];
  for (const k of Object.keys(fm.map)) {
    if (ALLOWED_KEYS.includes(k)) continue;
    if (HOST_KEYS.includes(k)) { add('info', 'FM-HOST', `宿主扩展字段: ${k}（跨宿主复用时在 references/hosts.md 说明映射）`); continue; }
    add('warn', 'FM-UNKNOWN', `非标准 frontmatter 字段: ${k}（官方允许的顶层键只有 ${ALLOWED_KEYS.join(', ')}）`);
  }
  if (fm.map.compatibility && fm.map.compatibility.length > 500) add('error', 'COMPAT-LEN', `compatibility 超长: ${fm.map.compatibility.length} > 500`);
  if (fm.map['allowed-tools'] && !/^[a-zA-Z0-9_\-, ]+$/.test(fm.map['allowed-tools'])) {
    add('warn', 'ALLOWED-TOOLS', `allowed-tools 格式可疑: ${fm.map['allowed-tools']}（应为逗号分隔的工具名列表）`);
  }
}

// README.md 禁令（官方明确要求：所有说明写在 SKILL.md 或 references/）
if (entries.some(e => e.isFile() && /^readme(\.md)?$/i.test(e.name))) {
  add('warn', 'README', 'skill 目录内不建议放 README.md（官方约定：说明写进 SKILL.md 或 references/）');
}

// 正文规模
if (body) {
  const chars = body.trim().length;
  if (chars < 400) add('warn', 'BODY-STUB', `正文仅 ${chars} 字符，可能是不完整的占位 skill`);
  if (chars > 30000) add('warn', 'BODY-HUGE', `正文 ${Math.round(chars / 1024)}KB，建议把细节移到 references/ 并在正文指示何时去读（渐进式披露）`);
  if (!/^#\s+\S+/m.test(body)) add('info', 'BODY-H1', '正文缺少一级标题（建议 # <技能名>）');
  const bodyNoCode = body.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]{1,200}`/g, '');
  if (/\b(TODO|TBD|FIXME)\b|待补充|待填写/.test(bodyNoCode)) add('warn', 'BODY-TODO', '正文含 TODO/TBD 等未完成标记');
  const whenOk = /(when to use|when not to use|don'?t use|何时使用|什么时候用|不适用)/i.test(body);
  if (!whenOk) add('warn', 'BODY-WHEN', '正文缺少「何时使用/何时不要用」章节（降低误触发）');
}

// 引用文件存在性（跳过代码块：块内的路径多是示例或运行时产物）
const files = walkFiles(dir);
const fileSet = new Set(files.map(f => path.relative(dir, f).replace(/\\/g, '/')));
if (text) {
  const prose = body.replace(/```[\s\S]*?```/g, '');
  // 强引用：行内代码或 markdown 链接里的路径 —— 这些是"真的让 agent 去读"的路径
  const strong = new Set();
  for (const m of prose.matchAll(/`([^`\n]{1,200})`/g)) if (/^(?:references|scripts|assets)\//.test(m[1].trim())) strong.add(m[1].trim());
  for (const m of prose.matchAll(/\]\(([^)\s]+)\)/g)) if (/^(?:references|scripts|assets)\//.test(m[1])) strong.add(m[1]);
  // 弱引用：纯散文里提到的路径 —— 可能是示例/建议文件名，缺了只提示
  const weak = new Set();
  for (const m of prose.matchAll(/(?:^|[\s(（:：])((?:references|scripts|assets)\/[A-Za-z0-9_.\-/]+)/gm)) weak.add(m[1].replace(/[.,;:]+$/, ''));

  const placeholder = p => /(?:xxx|yyy|X{2,}|<|\.\.\.|\{\{)/i.test(p);
  const ancestorDirs = [];
  let cur = path.dirname(dir);
  for (let i = 0; i < 4; i++) { ancestorDirs.push(cur); cur = path.dirname(cur); }
  const existsIn = p => fileSet.has(p) || fs.existsSync(path.join(dir, p)) || ancestorDirs.some(a => fs.existsSync(path.join(a, p)));

  for (const r of strong) {
    if (placeholder(r) || r.includes('*')) continue;
    if (existsIn(r)) continue;
    if (r.startsWith('references/') || r.startsWith('assets/')) add('error', 'REF-MISSING', `正文以行内代码/链接形式引用了不存在的文件: ${r}`);
    else add('warn', 'REF-MISSING', `引用的脚本不存在: ${r}（若为运行时生成可忽略）`);
  }
  for (const r of weak) {
    if (strong.has(r) || placeholder(r) || r.includes('*')) continue;
    if (existsIn(r)) continue;
    add('info', 'REF-UNSURE', `散文里提到但目录中不存在的路径: ${r}（若只是举例可忽略）`);
  }
  if (strong.size === 0 && files.some(f => /(^|\\)(references|scripts|assets)\\/.test(f))) {
    add('warn', 'REF-UNLINKED', '存在 references/scripts/assets 但正文没有用行内代码或链接引用它们（agent 不会主动去读）');
  }
}

// 体积与文件数
let totalBytes = 0;
for (const f of files) { try { totalBytes += fs.statSync(f).size; } catch {} }
const big = files.filter(f => { try { return fs.statSync(f).size > 5 * 1024 * 1024; } catch { return false; } });
if (big.length) add('warn', 'BIG-FILE', `存在 >5MB 文件（skill 应便于分发）: ${big.map(f => path.relative(dir, f)).join(', ')}`);
if (totalBytes > 50 * 1024 * 1024) add('warn', 'BIG-SKILL', `skill 目录 ${Math.round(totalBytes / 1024 / 1024)}MB，建议把大资源外置`);

const summary = {
  target: dir,
  skillMd: !!skillMdEntry,
  bytes: totalBytes,
  files: files.length,
  errors: problems.filter(p => p.level === 'error'),
  warnings: problems.filter(p => p.level === 'warn'),
  infos: problems.filter(p => p.level === 'info')
};

if (jsonOut) {
  console.log(JSON.stringify(summary, null, 2));
} else {
  if (!quiet) {
    console.log(`\n校验: ${dir}`);
    console.log(`  文件数 ${files.length}，总体积 ${(totalBytes / 1024).toFixed(1)}KB\n`);
  }
  for (const p of problems) {
    const tag = p.level === 'error' ? '✗ ERROR' : p.level === 'warn' ? '! WARN ' : '· INFO ';
    console.log(`${tag} [${p.code}] ${p.msg}`);
  }
  const e = summary.errors.length, w = summary.warnings.length;
  console.log(`\n结果: ${e ? '未通过' : '通过'}（error ${e} / warn ${w}）`);
}
process.exit(summary.errors.length ? 1 : 0);
