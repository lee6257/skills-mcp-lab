param(
  [string]$ProxyUrl = 'http://127.0.0.1:7890',
  [int]$Retries = 3
)
# NOTE: keep this file ASCII-only (Windows PowerShell 5.1 reads .ps1 as ANSI without BOM).
# Targeted backfill: small repos first, big repos last. Explicit HTTP proxy is required on this machine.
$ErrorActionPreference = 'Continue'
$root = Resolve-Path (Join-Path $PSScriptRoot '..')
$corpus = Join-Path $root '01-corpus'
$logDir = Join-Path $root '00-manifest\clone-log'
New-Item -ItemType Directory -Force -Path $logDir | Out-Null
$log = Join-Path $logDir 'priority-clone.txt'

# download order: cheap first
$targets = @(
  @{ id='mcp-python-sdk';                    repo='modelcontextprotocol/python-sdk';                  cat='mcp-tooling' },
  @{ id='mcp-spec';                          repo='modelcontextprotocol/modelcontextprotocol';        cat='protocol' },
  @{ id='punkpeye-awesome-mcp-servers';      repo='punkpeye/awesome-mcp-servers';                     cat='awesome-lists' },
  @{ id='anthropics-claude-plugins-official';repo='anthropics/claude-plugins-official';               cat='skills' },
  @{ id='cyanheads-obsidian-mcp';            repo='cyanheads/obsidian-mcp-server';                    cat='mcp-servers' },
  @{ id='fastmcp';                           repo='jlowin/fastmcp';                                   cat='mcp-tooling' },
  @{ id='awslabs-mcp';                       repo='awslabs/mcp';                                      cat='mcp-servers' }
)

function Test-Present([string]$dest) {
  if (-not (Test-Path -LiteralPath (Join-Path $dest '.git'))) { return $false }
  $n = (Get-ChildItem -LiteralPath $dest -Recurse -File -Force -ErrorAction SilentlyContinue | Where-Object { $_.FullName -notmatch '\\\.git\\' } | Measure-Object).Count
  return ($n -gt 5)
}

$gitBase = @()
if ($ProxyUrl) { $gitBase = @('-c', ('http.proxy=' + $ProxyUrl), '-c', ('https.proxy=' + $ProxyUrl)) }

foreach ($t in $targets) {
  $dest = Join-Path $corpus ($t.cat + '\' + $t.id)
  if (Test-Present $dest) { Add-Content -LiteralPath $log -Value ("[{0}] SKIP {1}" -f (Get-Date).ToString('s'), $t.id); continue }
  New-Item -ItemType Directory -Force -Path (Split-Path -LiteralPath $dest) | Out-Null
  $ok = $false
  for ($attempt = 1; $attempt -le $Retries; $attempt++) {
    if (Test-Path -LiteralPath $dest) { Remove-Item -LiteralPath $dest -Recurse -Force -ErrorAction SilentlyContinue }
    $sw = [System.Diagnostics.Stopwatch]::StartNew()
    $out = & git @gitBase -c core.longpaths=true -c http.connectTimeout=25 -c http.lowSpeedLimit=0 -c http.lowSpeedTime=600 clone --depth 1 --single-branch --quiet ("https://github.com/" + $t.repo + ".git") $dest 2>&1
    $sw.Stop()
    if ($LASTEXITCODE -eq 0 -and (Test-Present $dest)) {
      $mb = ((Get-ChildItem -LiteralPath $dest -Recurse -File -Force -ErrorAction SilentlyContinue | Measure-Object Length -Sum).Sum / 1MB)
      Add-Content -LiteralPath $log -Value ("[{0}] OK   {1} ({2:N1} MB, {3:N0}s, try {4})" -f (Get-Date).ToString('s'), $t.id, $mb, $sw.Elapsed.TotalSeconds, $attempt)
      $ok = $true; break
    }
    $msg = (($out | Out-String) -replace '\s+', ' ').Trim(); if ($msg.Length -gt 140) { $msg = $msg.Substring(0,140) }
    Add-Content -LiteralPath $log -Value ("[{0}] TRY{1} {2}: {3}" -f (Get-Date).ToString('s'), $attempt, $t.id, $msg)
    Start-Sleep -Seconds (5 * $attempt)
  }
  if (-not $ok) { Add-Content -LiteralPath $log -Value ("[{0}] FAIL {1}" -f (Get-Date).ToString('s'), $t.id) }
}
Add-Content -LiteralPath $log -Value ("[{0}] done" -f (Get-Date).ToString('s'))

