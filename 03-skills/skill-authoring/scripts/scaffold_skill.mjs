#!/usr/bin/env node
// scaffold_skill.mjs — 从模板生成一个合规的 skill 目录（零依赖，Node >= 18）
// 用法:
//   node scaffold_skill.mjs --name my-skill [--type workflow] [--out DIR] [--force]
// type: minimal | workflow | reference | tooling | review   (默认 minimal)
// 生成: <out>/<name>/SKILL.md  以及按类型需要的 references/ scripts/ assets/ evals/
import fs from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
const arg = (k, d = '') => { const i = argv.indexOf('--' + k); return i >= 0 ? (argv[i + 1] || '') : d; };
const flag = k => argv.includes('--' + k);

const name = arg('name');
const type = arg('type', 'minimal');
const outRoot = path.resolve(arg('out', process.cwd()));
const title = arg('title', name);
const force = flag('force');

if (!name) { console.error('缺少 --name'); process.exit(2); }
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) {
  console.error(`name 必须是 kebab-case（小写字母/数字/连字符，无首尾/连续连字符）: ${name}`);
  process.exit(2);
}
const TYPES = ['minimal', 'workflow', 'reference', 'tooling', 'review'];
if (!TYPES.includes(type)) { console.error(`--type 必须是 ${TYPES.join(' | ')}`); process.exit(2); }

const skillDir = path.join(outRoot, name);
const templateDir = path.resolve(import.meta.dirname, '..', 'assets', 'templates');
const tplPath = path.join(templateDir, `${type}.md`);
if (!fs.existsSync(tplPath)) { console.error(`模板不存在: ${tplPath}`); process.exit(2); }
if (fs.existsSync(skillDir) && !force) {
  console.error(`目录已存在（加 --force 覆盖）: ${skillDir}`);
  process.exit(2);
}

// 不覆盖用户已有内容：只创建缺失文件
fs.mkdirSync(skillDir, { recursive: true });

const tpl = fs.readFileSync(tplPath, 'utf8');
const filled = tpl
  .replaceAll('{{name}}', name)
  .replaceAll('{{title}}', title)
  .replaceAll('{{description_HINT}}', `待填写：${title}`);

fs.writeFileSync(path.join(skillDir, 'SKILL.md'), filled, 'utf8');

const wantDirs = {
  minimal: [],
  workflow: ['references', 'scripts'],
  reference: ['references'],
  tooling: ['scripts'],
  review: ['references', 'scripts']
}[type];
for (const d of wantDirs) fs.mkdirSync(path.join(skillDir, d), { recursive: true });
fs.mkdirSync(path.join(skillDir, 'evals'), { recursive: true });

// evals 骨架：模型触发的技能建议随版本维护触发用例
const evalsPath = path.join(skillDir, 'evals', 'evals.json');
if (!fs.existsSync(evalsPath)) {
  const evals = {
    skill: name,
    cases: [
      { id: 'p1', expect: 'trigger', input: '待填写：用户可能说的一句话' },
      { id: 'p2', expect: 'trigger', input: '待填写：另一种措辞' },
      { id: 'n1', expect: 'no-trigger', input: '待填写：相邻任务（应由别的技能处理）' }
    ]
  };
  fs.writeFileSync(evalsPath, JSON.stringify(evals, null, 2) + '\n', 'utf8');
}

console.log(`已生成: ${skillDir}`);
console.log(`  类型: ${type}`);
console.log('  下一步:');
console.log(`    1. 填写 description（200-1024 字符，含 Use when 触发列举）`);
console.log(`    2. node ${path.relative(process.cwd(), path.join(import.meta.dirname, 'validate_skill.mjs'))} "${skillDir}"`);
