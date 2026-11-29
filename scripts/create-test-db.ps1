$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$passwordFile = Join-Path $root '.pg-admin-password'
$psql = 'C:\Program Files\PostgreSQL\17\bin\psql.exe'
if (Test-Path -LiteralPath $passwordFile) {
  $env:PGPASSWORD = [System.IO.File]::ReadAllText($passwordFile).Trim()
} else {
  $secret = Read-Host 'PostgreSQL postgres password' -AsSecureString
  $pointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secret)
  try { $env:PGPASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer) }
  finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer) }
}
try {
  $exists = & $psql -w -X -h localhost -U postgres -d postgres -Atqc "SELECT 1 FROM pg_database WHERE datname='holastay_test'"
  if ($LASTEXITCODE -ne 0) { throw 'Administrator connection failed.' }
  if ($exists -ne '1') {
    & $psql -w -X -v ON_ERROR_STOP=1 -h localhost -U postgres -d postgres -c 'CREATE DATABASE holastay_test OWNER holastay_app' | Out-Null
    if ($LASTEXITCODE -ne 0) { throw 'Test database creation failed.' }
  }
  Write-Output 'holastay_test is ready.'
} finally {
  Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue
  Remove-Item -LiteralPath $passwordFile -Force -ErrorAction SilentlyContinue
}
