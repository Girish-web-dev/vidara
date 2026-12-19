$ErrorActionPreference = "Stop"
$workspace = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$processes = @(Get-CimInstance Win32_Process)
$listeners = @(Get-NetTCPConnection -State Listen -LocalPort 5000, 5173 -ErrorAction SilentlyContinue)
$processById = @{}
foreach ($process in $processes) {
  $processById[[int]$process.ProcessId] = $process
}

$targets = @{}
foreach ($listener in $listeners) {
  $currentId = [int]$listener.OwningProcess
  $chain = @()
  $belongsToWorkspace = $false
  $visited = @{}
  while ($processById.ContainsKey($currentId) -and -not $visited.ContainsKey($currentId)) {
    $visited[$currentId] = $true
    $process = $processById[$currentId]
    if ($process.Name -notin @("node.exe", "cmd.exe", "esbuild.exe")) { break }
    $chain += $currentId
    if ($process.CommandLine -and $process.CommandLine.Contains($workspace)) {
      $belongsToWorkspace = $true
      break
    }
    $currentId = [int]$process.ParentProcessId
  }
  if ($belongsToWorkspace) {
    foreach ($id in $chain) { $targets[$id] = $true }
  } else {
    Write-Warning "Port $($listener.LocalPort) is used by PID $($listener.OwningProcess), which could not be associated with Vidara."
  }
}

foreach ($id in $targets.Keys) {
  Stop-Process -Id $id -Force -ErrorAction SilentlyContinue
}
foreach ($port in @(5000, 5173)) {
  $remaining = Get-NetTCPConnection -State Listen -LocalPort $port -ErrorAction SilentlyContinue
  if ($remaining) { Write-Warning "Port $port is still in use." }
  else { Write-Host "Port $port is free." }
}
