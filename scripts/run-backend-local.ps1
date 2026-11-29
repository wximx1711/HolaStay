$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
& (Join-Path $PSScriptRoot 'load-env.ps1') | Out-Null
Remove-Item Env:DEBUG -ErrorAction SilentlyContinue
Set-Location (Join-Path $root 'backend')
& .\mvnw.cmd spring-boot:run -q
