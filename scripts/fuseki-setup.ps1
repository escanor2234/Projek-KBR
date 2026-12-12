param(
    [string]$Source = ""
)

$Root = Split-Path -Parent $PSScriptRoot
$Dest = Join-Path $Root "tools\fuseki"

if (-not (Test-Path (Join-Path $Dest "fuseki-server.bat"))) {
    if (-not $Source) {
        $Source = Join-Path $env:USERPROFILE "Downloads\apache-jena-fuseki-6.2.0\apache-jena-fuseki-6.2.0"
    }
    if (-not (Test-Path (Join-Path $Source "fuseki-server.bat"))) {
        throw "Folder Fuseki tidak ditemukan. Unduh apache-jena-fuseki dan isi -Source."
    }
    New-Item -ItemType Directory -Force (Split-Path -Parent $Dest) | Out-Null
    Copy-Item -Recurse $Source $Dest
    Write-Host "Fuseki disalin ke $Dest"
}

& (Join-Path $PSScriptRoot "fuseki-start.ps1")
& (Join-Path $PSScriptRoot "fuseki-load.ps1")
