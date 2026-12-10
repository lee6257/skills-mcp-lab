param(
  [string]$RepoName = 'skills-mcp-lab',
  [switch]$Private,
  [string]$ProxyUrl = 'http://127.0.0.1:7890'
)
# NOTE: keep this file ASCII-only (Windows PowerShell 5.1 reads .ps1 as ANSI without BOM).
# One-shot publish: log in (browser), create the GitHub repo, push, print the URL.
# Run it yourself in an interactive terminal:
#   powershell -NoProfile -ExecutionPolicy Bypass -File .\04-scripts\publish-to-github.ps1
$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '..')
Set-Location $root

if ($ProxyUrl) { $env:HTTP_PROXY = $ProxyUrl; $env:HTTPS_PROXY = $ProxyUrl }

Write-Host "repo dir : $root"
Write-Host "target   : $RepoName ($(if ($Private) {'private'} else {'public'}))"
Write-Host ''

# 1) auth
& gh auth status *> $null
if ($LASTEXITCODE -ne 0) {
  Write-Host '需要登录 GitHub：接下来会用浏览器授权，授权完成后自动继续。'
  & gh auth login --hostname github.com --git-protocol https --web
  if ($LASTEXITCODE -ne 0) { throw 'gh auth login failed (network or authorization issue)' }
}
& gh auth setup-git | Out-Null

# 2) who am i
$owner = (& gh api /user --jq .login)
if (-not $owner) { throw 'cannot resolve GitHub account' }
Write-Host "account  : $owner"

# 3) origin
git remote remove origin 2>$null
& gh repo view "$owner/$RepoName" *> $null
if ($LASTEXITCODE -ne 0) {
  Write-Host "creating repo $owner/$RepoName ..."
  $vis = if ($Private) { '--private' } else { '--public' }
  & gh repo create "$RepoName" $vis --source . --remote origin
  if ($LASTEXITCODE -ne 0) { throw 'gh repo create failed' }
  git push -u origin main
} else {
  Write-Host "repo exists, pushing ..."
  git remote add origin "https://github.com/$owner/$RepoName.git"
  git push -u origin main
}
if ($LASTEXITCODE -ne 0) { throw 'git push failed' }

# 4) url
$url = (& gh repo view "$owner/$RepoName" --json url --jq .url)
Write-Host ''
Write-Host "PUBLISHED: $url"
Write-Host "文件数: $((git ls-files | Measure-Object).Count) 个；体积见 PUBLISH.md（不含 01-corpus）"
