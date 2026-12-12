param(
    [int]$Port = 3030,
    [string]$Dataset = "/onet"
)

$Root = Split-Path -Parent $PSScriptRoot
$Fuseki = Join-Path $Root "tools\fuseki"
if (-not (Test-Path (Join-Path $Fuseki "fuseki-server.bat"))) {
    throw "Fuseki belum ada di $Fuseki. Jalankan scripts\fuseki-setup.ps1 lebih dulu."
}

$endpoint = "http://127.0.0.1:$Port$Dataset"
try {
    Invoke-WebRequest "$endpoint/sparql?query=ASK%7B%7D" `
        -Headers @{ Accept = "application/sparql-results+json" } `
        -UseBasicParsing -TimeoutSec 3 | Out-Null
    Write-Host "Fuseki sudah berjalan di $endpoint"
    return
} catch {
    # belum berjalan; lanjut start
}

$Data = Join-Path $Root "data\fuseki\onet"
New-Item -ItemType Directory -Force $Data | Out-Null
$out = Join-Path $env:TEMP "fuseki_out.log"
$err = Join-Path $env:TEMP "fuseki_err.log"

$argLine = "--loc=`"$Data`" --update --port=$Port $Dataset"
Start-Process -FilePath (Join-Path $Fuseki "fuseki-server.bat") `
    -ArgumentList $argLine `
    -WorkingDirectory $Fuseki `
    -RedirectStandardOutput $out `
    -RedirectStandardError $err `
    -WindowStyle Hidden

for ($i = 0; $i -lt 20; $i++) {
    Start-Sleep -Seconds 1
    try {
        Invoke-WebRequest "$endpoint/sparql?query=ASK%7B%7D" `
            -Headers @{ Accept = "application/sparql-results+json" } `
            -UseBasicParsing -TimeoutSec 3 | Out-Null
        Write-Host "Fuseki berjalan di $endpoint"
        return
    } catch {
        # tunggu
    }
}

Write-Host "Fuseki gagal start. Log: $err"
throw "Fuseki tidak merespons di $endpoint"
