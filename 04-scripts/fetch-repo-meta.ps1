param([switch]$Force)
# NOTE: keep this file ASCII-only (Windows PowerShell 5.1 reads .ps1 as ANSI without BOM).
$ErrorActionPreference = 'Continue'
$root = Resolve-Path (Join-Path $PSScriptRoot '..')
$manifestPath = Join-Path $root '00-manifest\repos.json'
$outPath = Join-Path $root '00-manifest\repo-meta.json'

$manifest = Get-Content -LiteralPath $manifestPath -Raw -Encoding UTF8 | ConvertFrom-Json
$meta = @{}
if ((Test-Path -LiteralPath $outPath) -and (-not $Force)) {
  $existing = Get-Content -LiteralPath $outPath -Raw -Encoding UTF8 | ConvertFrom-Json
  foreach ($p in $existing.PSObject.Properties) { $meta[$p.Name] = $p.Value }
}

foreach ($r in $manifest.repos) {
  if ($meta.ContainsKey($r.repo) -and -not $Force) { continue }
  $json = & gh api "/repos/$($r.repo)" 2>$null
  if ($LASTEXITCODE -ne 0 -or -not $json) { Write-Output ("META FAIL {0}" -f $r.repo); Start-Sleep -Seconds 2; continue }
  try {
    $o = $json | ConvertFrom-Json
    $lic = "NOASSERTION"
    if ($o.license -and $o.license.spdx_id) { $lic = $o.license.spdx_id }
    $meta[$r.repo] = [ordered]@{
      full_name = $o.full_name
      stars = $o.stargazers_count
      forks = $o.forks_count
      open_issues = $o.open_issues_count
      size_kb = $o.size
      language = $o.language
      license = $lic
      pushed_at = $o.pushed_at
      created_at = $o.created_at
      archived = $o.archived
      description = $o.description
      topics = @($o.topics)
      default_branch = $o.default_branch
    }
    Write-Output ("META OK   {0}  stars={1} lic={2}" -f $o.full_name, $o.stargazers_count, $lic)
  } catch { Write-Output ("META PARSE FAIL {0}" -f $r.repo) }
  Start-Sleep -Milliseconds 200
}

($meta | ConvertTo-Json -Depth 6) | Set-Content -LiteralPath $outPath -Encoding UTF8
Write-Output ("saved {0} entries" -f $meta.Count)
