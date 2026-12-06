# Starts the AxisOS Windows Local UE 5.8 Verifier Bridge on 127.0.0.1:47891
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$repoRoot = Split-Path -Parent $scriptDir
Set-Location $repoRoot
Write-Host "Starting AxisOS Local UE 5.8 Verifier..." -ForegroundColor Cyan
npm run verifier:dev
