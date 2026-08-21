param(
    [ValidateSet('dev', 'prod')]
    [string]$Environment = 'dev'
)

$source = Join-Path $PSScriptRoot "..\k8s\overlays\$Environment\secret.env.example"
$target = Join-Path $PSScriptRoot "..\k8s\overlays\$Environment\secret.env"

if (Test-Path -LiteralPath $target) {
    Write-Host "O arquivo já existe e não foi alterado: $target"
    exit 0
}

Copy-Item -LiteralPath $source -Destination $target
Write-Host "Arquivo criado: $target"
Write-Host 'Edite APP_TOKEN antes de aplicar os manifestos. Não faça commit desse arquivo.'

