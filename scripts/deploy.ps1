param(
    [ValidateSet('dev', 'prod')]
    [string]$Environment = 'dev'
)

$overlay = Join-Path $PSScriptRoot "..\k8s\overlays\$Environment"
$secret = Join-Path $overlay 'secret.env'

if (-not (Get-Command kubectl -ErrorAction SilentlyContinue)) {
    throw 'kubectl não encontrado. Instale-o e configure o contexto do cluster antes de continuar.'
}
if (-not (Test-Path -LiteralPath $secret)) {
    throw "Arquivo ausente: $secret. Execute .\scripts\prepare-secrets.ps1 -Environment $Environment."
}

kubectl kustomize $overlay | kubectl apply --server-side --dry-run=client -f -
kubectl apply -k $overlay
kubectl rollout status deployment/k8s-config-demo -n "k8s-lab-$Environment" --timeout=120s

