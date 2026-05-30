# Run sync every 6 hours
# Usage (PowerShell as Administrator):
#   cd C:\path\to\ai-meter
#   .\agent\scheduler\register-task.ps1

$TaskName = "AI-Meter-Sync"
$ProjectRoot = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$NpmPath = (Get-Command npm -ErrorAction SilentlyContinue).Source

if (-not $NpmPath) {
  Write-Error "npm not found in PATH"
  exit 1
}

$Action = New-ScheduledTaskAction -Execute $NpmPath -Argument "run sync -- --no-push" -WorkingDirectory $ProjectRoot
$Trigger = New-ScheduledTaskTrigger -Once -At (Get-Date) -RepetitionInterval (New-TimeSpan -Hours 6) -RepetitionDuration ([TimeSpan]::MaxValue)
$Settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable

Register-ScheduledTask -TaskName $TaskName -Action $Action -Trigger $Trigger -Settings $Settings -Force
Write-Host "Registered scheduled task '$TaskName' — runs every 6 hours"
