# Execução e roteiro de demonstração

## Pré-requisitos

- Node.js 20+ para testes locais;
- Docker para construir a imagem;
- Um cluster Kubernetes local (Minikube, Kind ou Docker Desktop) e `kubectl` configurado;
- Metrics Server para visualizar o HPA;
- Um Ingress Controller (por exemplo, ingress-nginx) para usar o Ingress.

## Validar a aplicação localmente

```powershell
npm ci
npm run lint
npm test
npm start
```

Em outro terminal:

```powershell
Invoke-RestMethod http://localhost:3000/api/message
Invoke-RestMethod http://localhost:3000/healthz
```

## Preparar e implantar em desenvolvimento

1. Construa a imagem: `docker build -t k8s-config-demo:local .`.
2. Se usar Kind, carregue-a: `kind load docker-image k8s-config-demo:local --name <nome-do-cluster>`.
3. Gere o arquivo local de segredo: `./scripts/prepare-secrets.ps1 -Environment dev`.
4. Opcionalmente, altere o token apenas no arquivo `k8s/overlays/dev/secret.env`.
5. Aplique e aguarde o rollout: `./scripts/deploy.ps1 -Environment dev`.

## Conferir o resultado

```powershell
kubectl get all -n k8s-lab-dev
kubectl get ingress,hpa,pdb -n k8s-lab-dev
kubectl get configmap -n k8s-lab-dev
kubectl describe hpa k8s-config-demo -n k8s-lab-dev
kubectl port-forward service/k8s-config-demo 8080:80 -n k8s-lab-dev
```

Com o port-forward aberto, acesse `http://localhost:8080/api/message`. A resposta confirma o ambiente e a versão, mas apenas informa se um segredo foi configurado, sem revelar seu valor.

## Demonstração sugerida (6 a 8 minutos)

1. Mostre a árvore do repositório e o `README`.
2. Execute os testes e explique o endpoint de saúde.
3. Exiba `k8s/base/deployment.yaml`: réplicas, probes, recursos e referências a ConfigMap/Secret.
4. Mostre `kubectl get all -n k8s-lab-dev` e a resposta do endpoint via port-forward.
5. Mostre `kubectl get hpa` e explique que o Metrics Server fornece a métrica de CPU.
6. Compare `dev` e `prod` nos overlays, enfatizando a mesma base e configurações diferentes.

## Limpeza

```powershell
kubectl delete -k k8s/overlays/dev
```

