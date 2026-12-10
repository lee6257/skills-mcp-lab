param(
  [int]$Shard = 1,
  [int]$Shards = 4,
  [switch]$Force
)
# NOTE: keep this file ASCII-only: Windows PowerShell 5.1 reads .ps1 as ANSI when no BOM.
$ErrorActionPreference = 'Continue'
$root = Resolve-Path (Join-Path $PSScriptRoot '..')
$manifestPath = Join-Path $root '00-manifest\repos.json'
$corpus = Join-Path $root '01-corpus'
$logDir = Join-Path $root '00-manifest\clone-log'
New-Item -ItemType Directory -Force -Path $logDir | Out-Null

$manifest = Get-Content -LiteralPath $manifestPath -Raw -Encoding UTF8 | ConvertFrom-Json
$repos = @($manifest.repos)
$total = $repos.Count

function Get-DirSize([string]$p) {
  if (-not (Test-Path -LiteralPath $p)) { return [int64]0 }
  $m = Get-ChildItem -LiteralPath $p -Recurse -File -Force -ErrorAction SilentlyContinue | Measure-Object -Property Length -Sum
  return [int64]$m.Sum
}

$results = @()
for ($i = 0; $i -lt $total; $i++) {
  if (($i % $Shards) -ne ($Shard - 1)) { continue }
  $r = $repos[$i]
  $dest = Join-Path $corpus ($r.category + "\" + $r.id)
  $url = "https://github.com/" + $r.repo + ".git"
  $status = "unknown"; $msg = ""; $size = [int64]0

  if ((Test-Path -LiteralPath (Join-Path $dest ".git")) -and (-not $Force)) {
    $size = Get-DirSize $dest
    $status = "exists"
    Write-Output ("[shard{0}] SKIP  {1}" -f $Shard, $r.id)
  } else {
    New-Item -ItemType Directory -Force -Path (Split-Path -LiteralPath $dest) | Out-Null
    if (Test-Path -LiteralPath $dest) { Remove-Item -LiteralPath $dest -Recurse -Force -ErrorAction SilentlyContinue }
    $sw = [System.Diagnostics.Stopwatch]::StartNew()
    $out = & git -c core.longpaths=true clone --depth 1 --single-branch --quiet $url $dest 2>&1
    $sw.Stop()
    if ($LASTEXITCODE -eq 0 -and (Test-Path -LiteralPath (Join-Path $dest ".git"))) {
      $size = Get-DirSize $dest
      $status = "ok"
      Write-Output ("[shard{0}] OK    {1} ({2:N1} MB, {3:N1}s)" -f $Shard, $r.id, ($size/1MB), $sw.Elapsed.TotalSeconds)
    } else {
      $status = "fail"
      $msg = (($out | Out-String) -replace '\s+', ' ').Trim()
      if ($msg.Length -gt 300) { $msg = $msg.Substring(0,300) }
      Write-Output ("[shard{0}] FAIL  {1} :: {2}" -f $Shard, $r.id, $msg)
    }
  }

  $files = 0
  if (Test-Path -LiteralPath $dest) {
    $files = (Get-ChildItem -LiteralPath $dest -Recurse -File -Force -ErrorAction SilentlyContinue | Measure-Object).Count
  }
  $results += [pscustomobject]@{
    id = $r.id; repo = $r.repo; category = $r.category; tier = $r.tier
    lang = $r.lang; status = $status; bytes = $size; files = $files
    relPath = ($r.category + "/" + $r.id); error = $msg; clonedAt = (Get-Date).ToString("s")
  }
}

$logFile = Join-Path $logDir ("shard-{0}.json" -f $Shard)
($results | ConvertTo-Json -Depth 5) | Set-Content -LiteralPath $logFile -Encoding UTF8
Write-Output ("[shard{0}] done {1} entries -> {2}" -f $Shard, $results.Count, $logFile)
