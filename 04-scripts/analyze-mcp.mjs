// Structural analyzer for the MCP corpus.
// Detects language/build stack, tool registrations, schema & transport features, engineering
// signals and README documentation quality. Emits 02-analysis/raw/mcp.json.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = 'C:/AI_Project/workspace/ai基础知识理解/skills-mcp-lab';
const CORPUS = path.join(ROOT, '01-corpus');
const OUT = path.join(ROOT, '02-analysis', 'raw');
fs.mkdirSync(OUT, { recursive: true });

const SKIP_DIRS = new Set(['.git', 'node_modules', 'dist', 'build', '.next', '.venv', 'venv', '__pycache__', '.idea', '.vscode', 'target', 'vendor', 'coverage', '.mypy_cache', '.pytest_cache']);
const CODE_EXT = { '.ts': 'ts', '.tsx': 'ts', '.js': 'js', '.mjs': 'js', '.py': 'py', '.go': 'go', '.rs': 'rs', '.cs': 'cs', '.java': 'java' };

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

function readSafe(p, max = 400000) {
  try {
    const st = fs.statSync(p);
    if (st.size > max) return fs.readFileSync(p, 'utf8').slice(0, max);
    return fs.readFileSync(p, 'utf8');
  } catch { return ''; }
}

const repoDirs = [];
for (const cat of fs.readdirSync(CORPUS)) {
  const catDir = path.join(CORPUS, cat);
  if (!fs.statSync(catDir).isDirectory()) continue;
  for (const id of fs.readdirSync(catDir)) {
    const d = path.join(catDir, id);
    if (fs.statSync(d).isDirectory()) repoDirs.push({ category: cat, id, dir: d });
  }
}
console.log(`repos: ${repoDirs.length}`);

const TOOL_PATTERNS = [
  { engine: 'ts-sdk', re: /(?:server|s)\s*\.\s*(?:tool|registerTool|addTool)\s*\(\s*['"`]([a-zA-Z0-9_.-]{2,80})['"`]/g },
  { engine: 'ts-sdk-object', re: /(?:server|s)\s*\.\s*(?:tool|registerTool|addTool)\s*\(\s*\{[^}]*?name\s*:\s*['"`]([a-zA-Z0-9_.-]{2,80})['"`]/g },
  { engine: 'py-decorator', re: /@(?:mcp|server|app|s)\s*\.\s*tool\s*\(\s*(?:name\s*=\s*)?['"]?([a-zA-Z0-9_.-]{2,80})?/g },
  { engine: 'py-tool-object', re: /\bTool\s*\(\s*name\s*=\s*['"]([a-zA-Z0-9_.-]{2,80})['"]/g },
  { engine: 'go-newtool', re: /mcp\.NewTool\s*\(\s*"([a-zA-Z0-9_.-]{2,80})"/g },
  { engine: 'cs-attribute', re: /\[McpServerTool\s*\(\s*Name\s*=\s*"([a-zA-Z0-9_.-]{2,80})"/g },
  { engine: 'cs-attribute-short', re: /\[McpServerTool[^\]]*?Name\s*=\s*"([a-zA-Z0-9_.-]{2,80})"/g },
  { engine: 'rs-tool', re: /#\[tool\s*\(\s*(?:name\s*=\s*"([a-zA-Z0-9_.-]{2,80})")?/g }
];
const VERB_PREFIXES = ['get', 'list', 'search', 'create', 'add', 'update', 'set', 'delete', 'remove', 'run', 'execute', 'read', 'write', 'fetch', 'query', 'find', 'check', 'validate', 'parse', 'extract', 'generate', 'build', 'open', 'close', 'send', 'upload', 'download', 'convert', 'analyze', 'inspect', 'scan', 'sync', 'push', 'pull', 'install', 'deploy', 'test', 'edit', 'apply', 'resolve', 'describe', 'show', 'count', 'compare', 'merge', 'split', 'filter', 'sort', 'grep', 'map', 'embed', 'index'];
const README_PROBES = {
  install: /^##+\s*(?:installation|install|getting started|quick ?start|setup)/im,
  config: /^##+\s*(?:configuration|config|environment|env ?vars?|settings)/im,
  usage: /^##+\s*(?:usage|examples?|how to use)/im,
  toolsTable: /^##+\s*(?:tools?|available tools|features?|capabilities)/im,
  clientSetup: /(?:claude_desktop_config|mcpServers|claude mcp add|VS ?Code|Cursor|npx -y|uvx)/i,
  security: /^##+\s*(?:security|security considerations|auth|permissions?)/im,
  contributing: /^##+\s*(?:contributing|development)/im,
  license: /^##+\s*(?:license)/im,
  troubleshooting: /^##+\s*(?:troubleshooting|faq|known issues)/im,
  badges: /!\[.*\]\(https?:\/\/[^)]*badge[^)]*\)|\[!\[/i
};

const rows = [];
for (const r of repoDirs) {
  const files = walk(r.dir);
  const codeFiles = files.filter(f => CODE_EXT[path.extname(f).toLowerCase()]);
  const langCount = {};
  let loc = 0;
  for (const f of codeFiles) {
    const l = CODE_EXT[path.extname(f).toLowerCase()];
    langCount[l] = (langCount[l] || 0) + 1;
    try { loc += fs.readFileSync(f, 'utf8').split('\n').length; } catch {}
  }

  // manifests
  const manifests = [];
  const pkgFiles = files.filter(f => ['package.json', 'pyproject.toml', 'setup.py', 'go.mod', 'Cargo.toml', '.csproj'].includes(path.basename(f)));
  const sdkVersions = {};
  for (const f of pkgFiles.slice(0, 60)) {
    const txt = readSafe(f);
    const base = path.basename(f);
    if (base === 'package.json') {
      try {
        const j = JSON.parse(txt);
        const deps = { ...(j.dependencies || {}), ...(j.devDependencies || {}) };
        for (const k of Object.keys(deps)) if (k.includes('modelcontextprotocol') || k === 'fastmcp' || k.includes('mcp')) sdkVersions[k] = deps[k];
        if (j.bin) manifests.push(`bin:${Object.keys(j.bin).join(',')}`);
        if (j.mcpName) manifests.push(`mcpName:${j.mcpName}`);
      } catch {}
    } else {
      const m = txt.match(/(?:modelcontextprotocol[^\s"']*|fastmcp|mcp[>=~]|"mcp\[[^\]]*\]")\s*[=:>~^ ]\s*["']?([0-9][^"'\s,]*)/);
      if (m) sdkVersions['pkg:' + base] = m[0].slice(0, 80);
    }
  }

  // tool registrations
  const toolNames = new Set();
  const engineHit = new Set();
  let regCount = 0;
  let bareCSharpAttrs = 0;
  for (const f of codeFiles) {
    const txt = readSafe(f);
    if (f.endsWith('.cs')) {
      for (const m of txt.matchAll(/\[McpServerTool\b[^\]]*\]/g)) { bareCSharpAttrs++; if (!/Name\s*=/.test(m[0])) regCount++; }
    }
    for (const { engine, re } of TOOL_PATTERNS) {
      re.lastIndex = 0;
      let m;
      while ((m = re.exec(txt))) {
        regCount++;
        engineHit.add(engine);
        if (m[1]) toolNames.add(m[1]);
        if (m.index === re.lastIndex) re.lastIndex++;
      }
    }
  }
  const names = [...toolNames];
  const style = { snake: 0, camel: 0, kebab: 0, other: 0 };
  let verbFirst = 0;
  for (const n of names) {
    if (/^[a-z0-9]+(_[a-z0-9]+)+$/.test(n)) style.snake++;
    else if (/^[a-z][a-zA-Z0-9]*$/.test(n)) style.camel++;
    else if (n.includes('-')) style.kebab++;
    else style.other++;
    const head = n.split(/[_-]/)[0].toLowerCase();
    if (VERB_PREFIXES.includes(head)) verbFirst++;
  }
  const nameLen = names.map(n => n.length);
  const avgNameLen = nameLen.length ? Math.round(nameLen.reduce((a, b) => a + b, 0) / nameLen.length) : 0;

  // feature signals across source
  const srcAll = codeFiles.slice(0, 400).map(f => readSafe(f, 200000)).join('\n');
  const feat = {
    stdio: /StdioServerTransport|stdio_server|stdio\.Server|NewStdioServer|with_stdio|transport.*stdio/i.test(srcAll),
    sse: /SSEServerTransport|sse_server|SSE\b|EventSource/i.test(srcAll),
    streamableHttp: /StreamableHTTPServerTransport|streamable_http|streamableHttp/i.test(srcAll),
    oauth: /oauth|OAuth|bearer/i.test(srcAll),
    zod: /from ['"]zod['"]|import zod/.test(srcAll),
    pydantic: /from pydantic|pydantic import/.test(srcAll),
    inputSchema: /inputSchema|input_schema/.test(srcAll),
    outputSchema: /outputSchema|output_schema|structuredContent/.test(srcAll),
    annotations: /annotations\s*:|readOnlyHint|destructiveHint|idempotentHint/.test(srcAll),
    isError: /isError|is_error/.test(srcAll),
    pagination: /cursor|pagination|nextCursor|page_size|limit\b/i.test(srcAll),
    truncation: /truncat|max_chars|maxChars|MAX_OUTPUT|clamp/i.test(srcAll),
    sampling: /sampling|createMessage/.test(srcAll),
    resourcesPrim: /ListResourcesRequestSchema|registerResource|list_resources|@mcp\.resource/i.test(srcAll),
    promptsPrim: /registerPrompt|@mcp\.prompt|list_prompts/i.test(srcAll),
    rateLimit: /rate.?limit|retry|backoff/i.test(srcAll),
    logging: /logger|logging\.|console\.error/.test(srcAll)
  };

  // tests, ci, docker, examples
  const hasTests = files.some(f => /(^|[\\/])(tests?|__tests__|spec)[\\/]/.test(f) || /\.(test|spec)\.(ts|js|py|go)$/.test(f));
  const hasCI = files.some(f => /[\\/]\.github[\\/]workflows[\\/]/.test(f));
  const hasDocker = files.some(f => /Dockerfile|docker-compose/.test(path.basename(f)));
  const hasExamples = files.some(f => /[\\/]examples?[\\/]/.test(f));
  const docsFiles = files.filter(f => /[\\/]docs?[\\/]/.test(f) && /\.(md|mdx)$/.test(f)).length;

  // README
  const readmePath = files.find(f => /[\\/]README\.md$/i.test(f) && f.split(/[\\/]/).length - r.dir.split(/[\\/]/).length <= 2);
  const readme = readmePath ? readSafe(readmePath) : '';
  const readmeH2 = (readme.match(/^##+\s+/gm) || []).length;
  const readmeProbes = Object.fromEntries(Object.entries(README_PROBES).map(([k, re]) => [k, re.test(readme)]));

  // config examples / env docs
  const envVars = new Set();
  for (const m of srcAll.matchAll(/process\.env\.([A-Z0-9_]{3,})|os\.environ(?:\.get)?\(?\s*['"]([A-Z0-9_]{3,})|os\.getenv\(\s*['"]([A-Z0-9_]{3,})/g)) {
    const v = m[1] || m[2] || m[3];
    if (v && !/^(PATH|HOME|NODE_ENV|PWD|SHELL|TMPDIR|LANG|USER|CI)$/.test(v)) envVars.add(v);
  }

  rows.push({
    repoId: r.id, category: r.category, relPath: path.relative(CORPUS, r.dir).replace(/\\/g, '/'),
    totalFiles: files.length, codeFiles: codeFiles.length, loc,    primaryLang: Object.entries(langCount).sort((a, b) => b[1] - a[1])[0]?.[0] || '',
    langCount,
    sdk: sdkVersions, manifests,
    toolRegistrations: regCount, toolCount: names.length, toolNames: names.slice(0, 120),
    bareCSharpToolAttrs: bareCSharpAttrs,
    engine: [...engineHit],
    namingStyle: names.length ? style : null,
    avgToolNameLen: avgNameLen, verbFirstRatio: names.length ? +(verbFirst / names.length).toFixed(2) : 0,
    features: feat,
    hasTests, hasCI, hasDocker, hasExamples, docsFiles,
    envVarCount: envVars.size, envVars: [...envVars].slice(0, 30),
    readmeChars: readme.length, readmeH2, readmeProbes,
    readmePath: readmePath ? path.relative(r.dir, readmePath).replace(/\\/g, '/') : ''
  });
}

const realRows = rows.filter(r => r.totalFiles > 5 && r.codeFiles > 0);
fs.writeFileSync(path.join(OUT, 'mcp.json'), JSON.stringify(realRows, null, 1), 'utf8');
const rows2 = realRows;

const sum = {
  generatedAt: new Date().toISOString(),
  repos: rows2.length,
  skippedEmpty: rows.length - rows2.length,
  withToolRegistrations: rows2.filter(r => r.toolCount > 0).length,
  totalTools: rows2.reduce((a, r) => a + r.toolCount, 0),
  toolCountDistribution: rows2.filter(r => r.toolCount).map(r => ({ id: r.repoId, tools: r.toolCount })),
  langDistribution: rows2.reduce((acc, r) => { acc[r.primaryLang || '?'] = (acc[r.primaryLang || '?'] || 0) + 1; return acc; }, {}),
  featureFrequency: Object.keys(rows2[0]?.features || {}).reduce((acc, k) => { acc[k] = rows2.filter(r => r.features[k]).length; return acc; }, {}),
  signalFrequency: ['hasTests', 'hasCI', 'hasDocker', 'hasExamples'].reduce((acc, k) => { acc[k] = rows2.filter(r => r[k]).length; return acc; }, {}),
  readmeMedianChars: (() => { const a = rows2.map(r => r.readmeChars).sort((x, y) => x - y); return a[Math.floor(a.length / 2)]; })(),
  readmeProbeFrequency: Object.keys(rows2[0]?.readmeProbes || {}).reduce((acc, k) => { acc[k] = rows2.filter(r => r.readmeProbes[k]).length; return acc; }, {})
};
fs.writeFileSync(path.join(OUT, 'mcp-summary.json'), JSON.stringify(sum, null, 2), 'utf8');
console.log(JSON.stringify(sum, null, 2));

