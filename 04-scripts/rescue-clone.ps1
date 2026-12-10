param(
  [int]$MaxRounds = 40,
  [int]$RoundSleepSec = 90,
  [string]$ProxyUrl = 'http://127.0.0.1:7890'
)
# NOTE: keep this file ASCII-only (Windows PowerShell 5.1 reads .ps1 as ANSI without BOM).
# Patient rescue loop: while GitHub is reachable, clone every still-missing repo (priority order),
# one at a time. Survives long network outages by sleeping between rounds.
$ErrorActionPreference = 'Continue'
$root = Resolve-Path (Join-Path $PSScriptRoot '..')
$corpus = Join-Path $root '01-corpus'
$logDir = Join-Path $root '00-manifest\clone-log'
New-Item -ItemType Directory -Force -Path $logDir | Out-Null
$statusFile = Join-Path $logDir 'rescue-status.txt'

# priority order: skills/mcp core first
$priority = @('github-mcp-server','fastmcp','mcp-ts-sdk','mcp-inspector','awslabs-mcp','playwright-mcp',
  'supabase-mcp','cloudflare-mcp','mcp-playwright','serena','context7','quickstart-resources',
  'cyanheads-git-mcp','claude-skills-mcp','mcp-registry','anthropics-claude-code','github-awesome-copilot',
  'wshobson-agents','obra-superpowers-skills','mcp-create-python-server','mcp-create-typescript-server',
  'mongodb-mcp-server','stripe-agent-toolkit','mcp-use','smithery-cli','contains-studio-agents','cyanheads-obsidian-mcp','anthropics-claude-plugins-official','mcp-example-remote-server')

$manifest = @()
foreach ($f in @('repos.json','repos-extra.json')) {
  $p = Join-Path $root ("00-manifest\" + $f)
  if (Test-Path -LiteralPath $p) {
    $j = Get-Content -LiteralPath $p -Raw -Encoding UTF8 | ConvertFrom-Json
    $manifest += @($j.repos)
  }
}
$null = New-Item -ItemType File -Force -Path $statusFile

$proxyArgs = @()
if ($ProxyUrl) { $proxyArgs = @('-c', ('http.proxy=' + $ProxyUrl), '-c', ('https.proxy=' + $ProxyUrl)) }
function Test-Net {
  $null = & git @proxyArgs -c http.connectTimeout=10 ls-remote --exit-code --heads https://github.com/wong2/awesome-mcp-servers.git 2>&1
  return ($LASTEXITCODE -eq 0)
}

function Test-Present([string]$dest) {
  if (-not (Test-Path -LiteralPath (Join-Path $dest '.git'))) { return $false }
  $n = (Get-ChildItem -LiteralPath $dest -Recurse -File -Force -ErrorAction SilentlyContinue | Measure-Object).Count
  return ($n -gt 5)
}

for ($round = 1; $round -le $MaxRounds; $round++) {
  $missing = @()
  foreach ($r in $manifest) {
    $dest = Join-Path $corpus ($r.category + "\" + $r.id)
    if (-not (Test-Present $dest)) { $missing += $r }
  }
  if ($missing.Count -eq 0) {
    Add-Content -LiteralPath $statusFile -Value ("[{0}] all repos present, done" -f (Get-Date).ToString('s'))
    Write-Output "ALL PRESENT"
    break
  }
  # sort by priority
  $missing = $missing | Sort-Object @{ Expression = { $i = $priority.IndexOf($_.id); if ($i -lt 0) { 999 } else { $i } } }

  if (-not (Test-Net)) {
    Add-Content -LiteralPath $statusFile -Value ("[{0}] round {1}: network down, missing={2}, sleep {3}s" -f (Get-Date).ToString('s'), $round, $missing.Count, $RoundSleepSec)
    Start-Sleep -Seconds $RoundSleepSec
    continue
  }

  Add-Content -LiteralPath $statusFile -Value ("[{0}] round {1}: network UP, cloning {2} repos" -f (Get-Date).ToString('s'), $round, $missing.Count)
  foreach ($r in $missing) {
    $dest = Join-Path $corpus ($r.category + "\" + $r.id)
    New-Item -ItemType Directory -Force -Path (Split-Path -LiteralPath $dest) | Out-Null
    if (Test-Path -LiteralPath $dest) { Remove-Item -LiteralPath $dest -Recurse -Force -ErrorAction SilentlyContinue }
    $sw = [System.Diagnostics.Stopwatch]::StartNew()
    $out = & git @proxyArgs -c core.longpaths=true -c http.connectTimeout=20 -c http.lowSpeedLimit=500 -c http.lowSpeedTime=120 clone --depth 1 --single-branch --quiet ("https://github.com/" + $r.repo + ".git") $dest 2>&1
    $sw.Stop()
    if ($LASTEXITCODE -eq 0 -and (Test-Present $dest)) {
      $mb = ((Get-ChildItem -LiteralPath $dest -Recurse -File -Force -ErrorAction SilentlyContinue | Measure-Object Length -Sum).Sum / 1MB)
      $line = ("[{0}] OK   {1} ({2:N1} MB, {3:N0}s)" -f (Get-Date).ToString('s'), $r.id, $mb, $sw.Elapsed.TotalSeconds)
    } else {
      $msg = (($out | Out-String) -replace '\s+', ' ').Trim(); if ($msg.Length -gt 160) { $msg = $msg.Substring(0,160) }
      if (Test-Path -LiteralPath $dest) { Remove-Item -LiteralPath $dest -Recurse -Force -ErrorAction SilentlyContinue }
      $line = ("[{0}] FAIL {1} :: {2}" -f (Get-Date).ToString('s'), $r.id, $msg)
    }
    Add-Content -LiteralPath $statusFile -Value $line
    Write-Output $line
    Start-Sleep -Seconds 3
  }
  Start-Sleep -Seconds 20
}
Write-Output "rescue finished"

