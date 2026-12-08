# Runs recon2 for every team member (damage where Fribbels has a combo, SPD for everyone), up to 12 at a time.
param([int]$Samples = 1000, [int]$Parallel = 12)
$env:Path += ";$env:APPDATA\fnm\aliases\default"
$here = $PSScriptRoot
$teams = (Get-Content "$here\..\teams.json" -Raw | ConvertFrom-Json).teams
$chars = @($teams | ForEach-Object { $_.members; $_.flex } | Where-Object { $_ } | Select-Object -Unique)
$jobs = foreach ($c in $chars) { foreach ($m in 'damage', 'spd') { [pscustomobject]@{ char = $c; metric = $m } } }
$running = @()
foreach ($j in $jobs) {
  while (@($running | Where-Object { -not $_.HasExited }).Count -ge $Parallel) { Start-Sleep -Milliseconds 300 }
  $log = Join-Path $here ("recon2\" + ($j.char -replace '[^A-Za-z0-9]+', '_') + ".$($j.metric).log")
  New-Item -ItemType Directory -Force (Split-Path $log) | Out-Null
  $running += Start-Process node -ArgumentList @("`"$here\dist\recon2.js`"", '--char', "`"$($j.char)`"", '--metric', $j.metric, '--samples', $Samples) `
    -RedirectStandardOutput $log -RedirectStandardError "$log.err" -NoNewWindow -PassThru
}
$running | Wait-Process
Get-ChildItem "$here\recon2\*.log" | ForEach-Object { Get-Content $_ } | Where-Object { $_ }
