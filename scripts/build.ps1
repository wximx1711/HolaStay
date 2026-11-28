$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
if (Test-Path -LiteralPath (Join-Path $PSScriptRoot 'DEPLOYMENT_BLOCKED')) {
  throw 'Combined deployment blocked: local product workflows and acceptance checks are incomplete.'
}
if (Test-Path -LiteralPath (Join-Path $root 'frontend/src/data/initialRooms.ts')) {
  throw 'Combined deployment blocked: legacy frontend still bundles sample contacts and client-side admin. Complete Phase 5 first.'
}
Push-Location (Join-Path $root 'frontend')
try {
  npm ci
  if ($LASTEXITCODE -ne 0) { throw 'npm ci failed' }
  npm run build
  if ($LASTEXITCODE -ne 0) { throw 'frontend build failed' }
} finally { Pop-Location }
$static = Join-Path $root 'backend/src/main/resources/static'
New-Item -ItemType Directory -Force -Path $static | Out-Null
Copy-Item -LiteralPath (Join-Path $root 'frontend/dist/index.html') -Destination $static -Force
Copy-Item -LiteralPath (Join-Path $root 'frontend/dist/assets') -Destination $static -Recurse -Force
Copy-Item -LiteralPath (Join-Path $root 'frontend/dist/favicon.svg') -Destination $static -Force
Push-Location (Join-Path $root 'backend')
try {
  & .\mvnw.cmd -B package
  if ($LASTEXITCODE -ne 0) { throw 'backend build failed' }
} finally { Pop-Location }
