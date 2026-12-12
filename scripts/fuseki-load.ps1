param(
    [string]$Fuseki = "http://127.0.0.1:3030/onet"
)

$Root = Split-Path -Parent $PSScriptRoot
$Files = @(
    (Join-Path $Root "onet_elearning_ontology.ttl"),
    (Join-Path $Root "onet_elearning_abox.ttl")
)

foreach ($file in $Files) {
    if (-not (Test-Path $file)) {
        throw "File tidak ditemukan: $file"
    }
    Write-Host "Memuat $([System.IO.Path]::GetFileName($file))..."
    curl.exe -sS -X POST -H "Content-Type: text/turtle" --data-binary "@$file" "$Fuseki/data"
    if ($LASTEXITCODE -ne 0) {
        throw "Gagal memuat $file"
    }
}
Write-Host "Dataset siap di $Fuseki"
