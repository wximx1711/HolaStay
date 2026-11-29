$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$psql = 'C:\Program Files\PostgreSQL\17\bin\psql.exe'
if (-not (Test-Path -LiteralPath $psql)) { throw 'PostgreSQL 17 psql.exe not found.' }
$passwordFile = Join-Path $root '.pg-admin-password'
if (Test-Path -LiteralPath $passwordFile) {
  $env:PGPASSWORD = [System.IO.File]::ReadAllText($passwordFile).Trim()
} else {
  $secret = Read-Host 'PostgreSQL postgres password' -AsSecureString
  $pointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secret)
  try { $env:PGPASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer) }
  finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer) }
}
try {
  $role = & $psql -w -X -h localhost -U postgres -d postgres -Atqc "SELECT 1 FROM pg_roles WHERE rolname='holastay_app'"
  if ($LASTEXITCODE -ne 0) { throw 'Administrator connection failed.' }
  if ($role -eq '1') { throw 'holastay_app already exists; refusing to change its password.' }
  $bytes = New-Object byte[] 32
  $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
  try { $rng.GetBytes($bytes) } finally { $rng.Dispose() }
  $appPassword = ([BitConverter]::ToString($bytes)).Replace('-', '')
  "CREATE ROLE holastay_app LOGIN PASSWORD '$appPassword';" | & $psql -w -X -v ON_ERROR_STOP=1 -h localhost -U postgres -d postgres -f - | Out-Null
  if ($LASTEXITCODE -ne 0) { throw 'Application role creation failed.' }
  $db = & $psql -w -X -h localhost -U postgres -d postgres -Atqc "SELECT 1 FROM pg_database WHERE datname='holastay_dev'"
  if ($LASTEXITCODE -ne 0) { throw 'Database query failed.' }
  if ($db -ne '1') {
    & $psql -w -X -v ON_ERROR_STOP=1 -h localhost -U postgres -d postgres -c 'CREATE DATABASE holastay_dev OWNER holastay_app' | Out-Null
    if ($LASTEXITCODE -ne 0) { throw 'Development database creation failed.' }
  }
  $lines = @(
    'PORT=8080',
    'DATABASE_URL=jdbc:postgresql://localhost:5432/holastay_dev',
    'DATABASE_USERNAME=holastay_app',
    "DATABASE_PASSWORD=$appPassword",
    'COOKIE_SECURE=false',
    'ADMIN_BOOTSTRAP_EMAIL=',
    'ADMIN_BOOTSTRAP_PASSWORD=',
    'SPRING_PROFILES_ACTIVE=dev',
    'DEV_SEED_ENABLED=false',
    'DEV_SEED_PASSWORD='
  )
  [System.IO.File]::WriteAllLines((Join-Path $root '.env'), $lines, [System.Text.UTF8Encoding]::new($false))
  Write-Output 'Created holastay_dev, holastay_app and ignored .env.'
} finally {
  Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue
  Remove-Item -LiteralPath $passwordFile -Force -ErrorAction SilentlyContinue
}
