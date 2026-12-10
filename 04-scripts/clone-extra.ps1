param(
  [Parameter(Mandatory=$true)][string]$ListPath,
  [int]$Shard = 1,
  [int]$Shards = 1,
  [int]$Retries = 3
)
# NOTE: keep this file ASCII-only (Windows PowerShell 5.1 reads .ps1 as ANSI without BOM).
$ErrorActionPreference = 'Continue'
$root = Resolve-Path (Join-Path $PSScriptRoot '..')
$corpus = Join-Path $root '01-corpus'
$logDir = Join-Path $root '00-manifest\clone-log'
New-Item -ItemType Directory -Force -Path $logDir | Out-Null

$list = Get-Content -LiteralPath $ListPath -Raw -Encoding UTF8 | ConvertFrom-Json
$items = @($list.repos)
Write-Output ("shard {0}/{1}: {2} items" -f $Shard, $Shards, $items.Count)

function Get-DirSize([string]$p) {
  if (-not (Test-Path -LiteralPath $p)) { return [int64]0 }
  $m = Get-ChildItem -LiteralPath $p -Recurse -File -Force -ErrorAction SilentlyContinue | Measure-Object -Property Length -Sum
  return [int64]$m.Sum
}

$results = @()
for ($i = 0; $i -lt $items.Count; $i++) {
  if (($i % $Shards) -ne ($Shard - 1)) { continue }
  $r = $items[$i]
  $dest = Join-Path $corpus ($r.category + "\" + $r.id)
  $url = "https://github.com/" + $r.repo + ".git"
  $status = "unknown"; $msg = ""; $size = [int64]0

  if (Test-Path -LiteralPath (Join-Path $dest ".git")) {
    $size = Get-DirSize $dest
    $status = "exists"
    Write-Output ("SKIP  {0}" -f $r.id)
  } else {
    New-Item -ItemType Directory -Force -Path (Split-Path -LiteralPath $dest) | Out-Null
    for ($attempt = 1; $attempt -le $Retries; $attempt++) {
      if (Test-Path -LiteralPath $dest) { Remove-Item -LiteralPath $dest -Recurse -Force -ErrorAction SilentlyContinue }
      $sw = [System.Diagnostics.Stopwatch]::StartNew()
      $out = & git -c core.longpaths=true -c http.lowSpeedLimit=1000 -c http.lowSpeedTime=60 clone --depth 1 --single-branch --quiet $url $dest 2>&1
      $sw.Stop()
      if ($LASTEXITCODE -eq 0 -and (Test-Path -LiteralPath (Join-Path $dest ".git"))) {
        $size = Get-DirSize $dest
        $status = "ok"
        Write-Output ("OK    {0} ({1:N1} MB, {2:N1}s, try {3})" -f $r.id, ($size/1MB), $sw.Elapsed.TotalSeconds, $attempt)
        break
      }
      $status = "fail"
      $msg = (($out | Out-String) -replace '\s+', ' ').Trim()
      if ($msg.Length -gt 240) { $msg = $msg.Substring(0,240) }
      Write-Output ("TRY{0}  {1} failed: {2}" -f $attempt, $r.id, $msg)
      Start-Sleep -Seconds (5 * $attempt)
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

$logFile = Join-Path $logDir ("extra-{0}.json" -f $Shard)
($results | ConvertTo-Json -Depth 5) | Set-Content -LiteralPath $logFile -Encoding UTF8
Write-Output ("done {0} entries -> {1}" -f $results.Count, $logFile)
