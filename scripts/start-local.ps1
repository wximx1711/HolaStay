$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$scratch = Join-Path $root 'scratch'
$stateFile = Join-Path $scratch 'local-processes.json'
if (Test-Path -LiteralPath $stateFile) { throw 'Local process state exists. Run scripts/stop-local.ps1 first.' }
if (-not (Test-Path -LiteralPath (Join-Path $root '.env'))) { throw 'Missing .env. Run database setup first.' }
if (-not (Get-Command java -ErrorAction SilentlyContinue)) { throw 'Java is missing.' }
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw 'Node.js is missing.' }
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) { throw 'npm is missing.' }
if ((Test-NetConnection localhost -Port 8080 -InformationLevel Quiet) -or (Test-NetConnection localhost -Port 5173 -InformationLevel Quiet)) {
  throw 'Port 8080 or 5173 is already in use.'
}
& (Join-Path $PSScriptRoot 'load-env.ps1') | Out-Null
$psql = 'C:\Program Files\PostgreSQL\17\bin\psql.exe'
if (-not (Test-Path -LiteralPath $psql)) { throw 'PostgreSQL psql.exe is missing.' }
$env:PGPASSWORD = $env:DATABASE_PASSWORD
try {
  & $psql -w -X -h localhost -U $env:DATABASE_USERNAME -d holastay_dev -Atqc 'SELECT 1' | Out-Null
  if ($LASTEXITCODE -ne 0) { throw 'Application database connection failed.' }
} finally { Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue }
if (-not (Test-Path -LiteralPath (Join-Path $root 'frontend/node_modules'))) {
  Push-Location (Join-Path $root 'frontend')
  try { & npm ci; if ($LASTEXITCODE -ne 0) { throw 'npm ci failed.' } } finally { Pop-Location }
}
New-Item -ItemType Directory -Path $scratch -Force | Out-Null
$backendScript = Join-Path $PSScriptRoot 'run-backend-local.ps1'
$backend = Start-Process -FilePath 'powershell.exe' -ArgumentList "-NoProfile -ExecutionPolicy Bypass -File `"$backendScript`"" -WorkingDirectory $root -WindowStyle Hidden -RedirectStandardOutput (Join-Path $scratch 'backend-local.out.log') -RedirectStandardError (Join-Path $scratch 'backend-local.err.log') -PassThru
$frontend = Start-Process -FilePath 'powershell.exe' -ArgumentList '-NoProfile -ExecutionPolicy Bypass -Command "Set-Location frontend; npm run dev -- --host 127.0.0.1"' -WorkingDirectory $root -WindowStyle Hidden -RedirectStandardOutput (Join-Path $scratch 'frontend-local.out.log') -RedirectStandardError (Join-Path $scratch 'frontend-local.err.log') -PassThru
@{ backend = @{ id = $backend.Id; started = $backend.StartTime.ToString('o') }; frontend = @{ id = $frontend.Id; started = $frontend.StartTime.ToString('o') } } | ConvertTo-Json | Set-Content -LiteralPath $stateFile -Encoding utf8
Write-Output 'Starting HolaStay: http://localhost:5173 (API: http://localhost:8080).'
Write-Output 'Use scripts/stop-local.ps1 to stop both servers. Logs: scratch/*-local.*.log.'
