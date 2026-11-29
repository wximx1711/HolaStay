$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$stateFile = Join-Path $root 'scratch/local-processes.json'
if (-not (Test-Path -LiteralPath $stateFile)) { throw 'No local process state found.' }
$state = Get-Content -LiteralPath $stateFile -Raw | ConvertFrom-Json
foreach ($name in @('frontend', 'backend')) {
  $record = $state.$name
  $process = Get-Process -Id $record.id -ErrorAction SilentlyContinue
  if ($process -and $process.ProcessName -eq 'powershell' -and $process.StartTime.ToString('o') -eq $record.started) {
    & taskkill.exe /PID $record.id /T /F | Out-Null
  }
}
Remove-Item -LiteralPath $stateFile
Write-Output 'Local HolaStay processes stopped.'
