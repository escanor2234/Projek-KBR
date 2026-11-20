$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$env:FUSEKI_URL = "http://127.0.0.1:3030"
$env:FUSEKI_DATASET = "kbr"
Set-Location $root
python -m scripts.load_fuseki
python -m backend.app
