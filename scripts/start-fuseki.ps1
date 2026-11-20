$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$home = Join-Path $root "tools\fuseki\apache-jena-fuseki-6.2.0"
$db = Join-Path $root "tools\fuseki\db"

if (-not (Test-Path (Join-Path $home "fuseki-server.bat"))) {
    Write-Error "Fuseki belum ada di $home. Unduh Apache Jena Fuseki lalu ekstrak ke folder tersebut."
    exit 1
}
New-Item -ItemType Directory -Force -Path $db | Out-Null
Set-Location $home
Write-Host "Fuseki: http://127.0.0.1:3030  dataset /kbr"
.\fuseki-server.bat --update --loc="$db" /kbr
