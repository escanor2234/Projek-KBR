$processes = Get-CimInstance Win32_Process |
    Where-Object { $_.Name -eq "java.exe" -and $_.CommandLine -like "*fuseki-server.jar*" }

if (-not $processes) {
    Write-Host "Fuseki tidak sedang berjalan."
    exit 0
}

foreach ($process in $processes) {
    Stop-Process -Id $process.ProcessId -Force
    Write-Host "Fuseki dihentikan (PID $($process.ProcessId))."
}
