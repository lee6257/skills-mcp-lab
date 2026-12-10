param(
  [ValidateSet('claude','codex','cursor','custom')][string]$TargetHost = 'claude',
  [string]$Target = '',
  [switch]$Force
)
# NOTE: keep this file ASCII-only (Windows PowerShell 5.1 reads .ps1 as ANSI without BOM).
# $Host is a read-only automatic variable in PowerShell, hence $TargetHost.
# Install the skill packages in 03-skills/ into a host skill directory.
# Usage:
#   powershell -NoProfile -ExecutionPolicy Bypass -File install-skills.ps1 -TargetHost claude
#   powershell -NoProfile -ExecutionPolicy Bypass -File install-skills.ps1 -TargetHost custom -Target D:\my\skills
$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '..')
$src = Join-Path $root '03-skills'
if (-not (Test-Path -LiteralPath $src)) { throw "not found: $src" }

switch ($TargetHost) {
  'claude' { $dest = Join-Path $env:USERPROFILE '.claude\skills' }
  'codex'  { $dest = Join-Path $env:USERPROFILE '.codex\skills' }
  'cursor' { $dest = Join-Path $env:USERPROFILE '.cursor\skills' }
  'custom' {
    if (-not $Target) { throw "-TargetHost custom requires -Target <dir>" }
    $dest = $Target
  }
}

New-Item -ItemType Directory -Force -Path $dest | Out-Null
Write-Output ("source : {0}" -f $src)
Write-Output ("target : {0} ({1})" -f $dest, $TargetHost)
Write-Output ''

$packages = Get-ChildItem -LiteralPath $src -Directory | Where-Object { Test-Path (Join-Path $_.FullName 'SKILL.md') }
foreach ($p in $packages) {
  $to = Join-Path $dest $p.Name
  if (Test-Path -LiteralPath $to) {
    if (-not $Force) { Write-Output ("SKIP  {0} (exists; use -Force to overwrite)" -f $p.Name); continue }
    Remove-Item -LiteralPath $to -Recurse -Force
  }
  Copy-Item -LiteralPath $p.FullName -Destination $to -Recurse -Force
  $size = (Get-ChildItem -LiteralPath $to -Recurse -File | Measure-Object Length -Sum).Sum
  $files = (Get-ChildItem -LiteralPath $to -Recurse -File | Measure-Object).Count
  Write-Output ("OK    {0,-24} {1,3} files {2,8:N1} KB" -f $p.Name, $files, ($size/1KB))
}

Write-Output ''
$validator = Join-Path $src 'skill-authoring\scripts\validate_skill.mjs'
$node = Get-Command node -ErrorAction SilentlyContinue
if ($node -and (Test-Path -LiteralPath $validator)) {
  Write-Output 'verifying installed packages...'
  foreach ($p in $packages) {
    $out = & node $validator (Join-Path $dest $p.Name) 2>&1
    $verdict = ($out | Select-String -Pattern 'ERROR|error').Count
    if ($LASTEXITCODE -eq 0) { Write-Output ("PASS  {0}" -f $p.Name) }
    else { Write-Output ("FAIL  {0} -> run: node `"$validator`" `"$(Join-Path $dest $p.Name)`"" -f $p.Name) }
  }
} else {
  Write-Output 'node not found: skip verification (packages are copied anyway)'
}

Write-Output ''
Write-Output 'done. Notes:'
Write-Output '  - Claude Code: run "claude plugin validate" if you package these as a plugin.'
Write-Output '  - DSH: user-level skills come from a preset/bundle; see the dsh-doc skill for bundling.'
Write-Output '  - Re-run with -Force to overwrite an existing installation.'
