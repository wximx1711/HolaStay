$ErrorActionPreference = 'Stop'
$envFile = Join-Path (Resolve-Path (Join-Path $PSScriptRoot '..')).Path '.env'
if (-not (Test-Path -LiteralPath $envFile)) { throw 'Missing .env. Copy .env.example and fill in local database settings.' }
$allowed = @('PORT','DATABASE_URL','DATABASE_USERNAME','DATABASE_PASSWORD','COOKIE_SECURE','ADMIN_BOOTSTRAP_EMAIL','ADMIN_BOOTSTRAP_PASSWORD','DEV_SEED_PASSWORD','DEV_SEED_ENABLED','SPRING_PROFILES_ACTIVE','MAIL_ENABLED','MAIL_HOST','MAIL_PORT','MAIL_USERNAME','MAIL_PASSWORD','MAIL_FROM','MAIL_SMTP_AUTH','MAIL_STARTTLS','AUTH_OTP_HMAC_KEY','AI_ENABLED','AI_PROVIDER','AI_BASE_URL','AI_API_KEY','AI_MODEL')
$allowed += 'DEV_LANDLORD_DOMAIN'
foreach ($line in Get-Content -LiteralPath $envFile -Encoding utf8) {
  $trimmed = $line.Trim()
  if ($trimmed.Length -eq 0 -or $trimmed.StartsWith('#')) { continue }
  $parts = $trimmed.Split('=', 2)
  if ($parts.Count -ne 2 -or $parts[0] -notin $allowed) { throw "Unsupported setting in .env: $($parts[0])" }
  [Environment]::SetEnvironmentVariable($parts[0], $parts[1], 'Process')
}
if (-not $env:DATABASE_URL -or -not $env:DATABASE_USERNAME) { throw 'DATABASE_URL and DATABASE_USERNAME are required.' }
Write-Output 'Local settings loaded for this PowerShell session.'
