# Como reproduzir a simulação

Link para o vídeo da simulação guiada: https://youtu.be/lKDEEdScto8

Essa é a estrutura total do projeto que vamos simular:

                               USUÁRIOS
                                  │
                                  ▼
                         ┌─────────────────┐
                         │  Load Balancer  │
                         └────────┬────────┘
                                  │
                                  ▼
                         ┌─────────────────┐
                         │     SERVICE     │
                         │    minha-api    │
                         └────────┬────────┘
                                  │
                    seleciona Pods por label
                       app = minha-api
                                  │
              ┌───────────────────┼───────────────────┐
              │                   │                   │
              ▼                   ▼                   ▼
       ┌─────────────┐     ┌─────────────┐     ┌─────────────┐
       │    NODE A   │     │    NODE B   │     │    NODE C   │
       │             │     │             │     │             │
       │  ┌───────┐  │     │  ┌───────┐  │     │  ┌───────┐  │
       │  │ Pod   │  │     │  │ Pod   │  │     │  │ Pod   │  │
       │  │ Flask │  │     │  │ Flask │  │     │  │ Flask │  │
       │  └───────┘  │     │  └───────┘  │     │  └───────┘  │
       │             │     │             │     │             │
       │  ┌───────┐  │     │  ┌───────┐  │     │  ┌───────┐  │
       │  │ Pod   │  │     │  │ Pod   │  │     │  │ Pod   │  │
       │  │ Flask │  │     │  │ Flask │  │     │  │ Flask │  │
       │  └───────┘  │     │  └───────┘  │     │  └───────┘  │
       │      ⋮       │    │       ⋮      │     │      ⋮      │
       └─────────────┘     └─────────────┘     └─────────────┘
              ▲                   ▲                   ▲
              │                   │                   │
              └───────────────────┼───────────────────┘
                                  │
                         ┌────────▼────────┐
                         │    SCHEDULER    │
                         │                 │
                         │ Decide em qual  │
                         │ Node colocar    │
                         │ cada Pod        │
                         └────────┬────────┘
                                  │
                                  ▲
                                  │
                         ┌────────┴────────┐
                         │   DEPLOYMENT    │
                         │    minha-api    │
                         │                 │
                         │ Estado desejado │
                         │ replicas: N     │
                         └────────┬────────┘
                                  ▲
                                  │
                         ┌────────┴────────┐
                         │       HPA       │
                         │                 │
                         │ Observa CPU     │
                         │                 │
                         │ 2 ≤ Pods ≤ 10   │
                         │ Alvo: 50% CPU   │
                         └────────┬────────┘
                                  ▲
                                  │
                         ┌────────┴────────┐
                         │ METRICS SERVER  │
                         │                 │
                         │ CPU / Memória   │
                         │ dos Pods/Nodes  │
                         └─────────────────┘


### Endpoints

Vamos fazer uma API simples, com dois endpoints:

`GET /`

que vai retornar algo como:

"Olá! Eu sou a API."

E:

`GET /info`

que vai retornar informações sobre qual instância está respondendo. Quando tivermos três containers, poderemos perceber:

Requisição 1 → API #1
Requisição 2 → API #2
Requisição 3 → API #3

### Estrutura do projeto

Em uma pasta, copie os 3 arquivos da pasta `main` desse repositório, de modo que fiquem dessa forma:

```text
docker-kubernetes-simulacao/
│
├── app.py
├── requirements.txt
└── Dockerfile
```

### Construir a imagem

No terminal bash, digite:

```bash
docker build -t minha-api .
```

Agora temos uma imagem Docker. Uma imagem é como o molde da nossa aplicação, e o container é uma instância criada a partir desse molde.

### Criando o primeiro container

Ainda no bash, execute:

```bash
docker run -p 5000:5000 --name api-1 minha-api
```

Abrindo no navegador o link `http://localhost:5000`, você deverá receber a frase "Olá! Eu sou uma API rodando em um container."

E `http://localhost:5000/info` deverá retornar algo parecido com:

```json
{
    "mensagem": "Requisição atendida!",
    "container": "algum-id"
}
```

## Entra o Kubernetes

Agora que uma imagem foi criada e um container de exemplo foi testado, podemos iniciar a simulação de Kubernetes.

# Roteiro — Simulação Kubernetes com Kind

1. Verificar o Kind

```bash
kind version
kubectl version --client
docker --version
```

Neste repositório, ao criar nossa imagem, os arquivos em .devcontainer vão automaticamente ter instalado o Kind. Se quiser reproduzir esse comportamento em outro projeto, basta copiar esta mesma pasta.

2. Criar o primeiro cluster

```bash
kind create cluster --name laboratorio
```

Verifique:

```bash
kubectl get nodes
```

Deve aparecer algo semelhante a:

```text
NAME                    STATUS   ROLES
laboratorio-control-plane   Ready    control-plane
```

3. Carregar a imagem da API no Kind

Supondo que sua imagem se chame minha-api:latest:

```bash
kind load docker-image minha-api:latest --name laboratorio
```

4. Criar o Deployment

O deployment.yaml já está na pasta do diretório, copie ele e use na simulação.

Aplique:

```bash
kubectl apply -f deployment.yaml
```

Confira:

```bash
kubectl get deployments
kubectl get pods
```

5. Testar a recuperação automática

Descubra um Pod:

```bash
kubectl get pods
```

Apague um:

```bash
kubectl delete pod NOME_DO_POD
```

Depois:

```bash
kubectl get pods
```

O Kubernetes deverá criar outro automaticamente.

6. Criar o Service

Da mesma forma, use o service.yaml, como está no repositório.

Aplique:

```bash
kubectl apply -f service.yaml
```

Confira:

```bash
kubectl get services
```

7. Acessar a API

Como estamos no Codespaces/Kind, vamos usar port-forward:

```bash
kubectl port-forward service/minha-api 5000:5000
```

Em outro terminal:

```bash
curl http://localhost:5000/
```

E, se existir:

```bash
curl http://localhost:5000/health
```

8. Escalonamento manual

Edite:

```yaml
replicas: 6
```

e aplique:

```bash
kubectl apply -f deployment.yaml
```

Confira:

```bash
kubectl get pods
```

Também podemos experimentar:

```yaml
replicas: 10
```

e:

```bash
kubectl apply -f deployment.yaml
```

9. Criar o cluster com múltiplos Nodes

Agora crie cluster.yaml:

```yaml
kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4

nodes:
  - role: control-plane
  - role: worker
  - role: worker
```

Crie:

```bash
kind create cluster \
  --name laboratorio-multi \
  --config cluster.yaml
```

Confira os clusters:

```bash
kind get clusters
```

10. Selecionar o novo cluster

```bash
kubectl config use-context kind-laboratorio-multi
```

Confira:

```bash
kubectl get nodes
```

Você deverá ter:

```text
laboratorio-multi-control-plane
laboratorio-multi-worker
laboratorio-multi-worker2
```

11. Colocar a imagem no novo cluster

```bash
kind load docker-image minha-api:latest --name laboratorio-multi
```

12. Implantar a aplicação no novo cluster

```bash
kubectl apply -f deployment.yaml
kubectl apply -f service.yaml
```

Confira onde os Pods estão:

```bash
kubectl get pods -o wide
```

A coluna NODE mostrará em qual Node cada Pod foi colocado.

13. Simular a falha de um Node

Veja os containers do Kind:

```bash
docker ps --format "table {{.Names}}\t{{.Status}}"
```

Você verá:

```text
laboratorio-multi-control-plane
laboratorio-multi-worker
laboratorio-multi-worker2
```

Pare um worker:

```bash
docker stop laboratorio-multi-worker
```

Observe:

```bash
kubectl get nodes
```

e:

```bash
kubectl get pods -o wide
```

Para restaurá-lo:

```bash
docker start laboratorio-multi-worker
```

14. Instalar o Metrics Server

```bash
kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml
```

Verifique:

```bash
kubectl get pods -n kube-system
```

15. Corrigir o TLS do Metrics Server no Kind

Como vimos na nossa simulação, o Kind pode apresentar:

```text
x509: cannot validate certificate
```

Aplique:

```bash
kubectl patch deployment metrics-server -n kube-system --type=json -p='[
  {
    "op": "add",
    "path": "/spec/template/spec/containers/0/args/-",
    "value": "--kubelet-insecure-tls"
  },
  {
    "op": "add",
    "path": "/spec/template/spec/containers/0/args/-",
    "value": "--kubelet-preferred-address-types=InternalIP,Hostname"
  }
]'
```

Aguarde:

```bash
kubectl get pods -n kube-system
```

Até aparecer:

```text
metrics-server-xxxxx    1/1    Running
```

16. Testar as métricas

```bash
kubectl top nodes
```

E:

```bash
kubectl top pods
```

Se aparecer CPU e memória, está tudo pronto.

17. Criar o HPA

Crie hpa.yaml (para essa simulação, use o a)

Aplique:

```bash
kubectl apply -f hpa.yaml
```

Confira:

```bash
kubectl get hpa
```

18. Observar o autoscaling

Abra um terminal:

```bash
kubectl get hpa -w
```

Outro:

```bash
kubectl get pods -w
```

Outro:

```bash
kubectl top pods
```

19. Gerar carga

Se o port-forward estiver ativo:

```bash
while true; do curl -s http://localhost:5000/ > /dev/null; done
```

Deixe rodando.

O fluxo que estamos tentando observar é:

Carga aumenta
     ↓
CPU aumenta
     ↓
Metrics Server mede
     ↓
HPA percebe
     ↓
Deployment aumenta réplicas
     ↓
Mais Pods

Você pode acompanhar:

```bash
kubectl get hpa
```

e:

```bash
kubectl get pods
```

20. Parar a carga

Pressione:

```text
Ctrl + C
```

Depois continue observando:

```bash
kubectl get hpa -w
```

O HPA deverá eventualmente reduzir as réplicas, respeitando:

```text
minReplicas: 2
```

Portanto, o ciclo completo é:

          CARGA
            │
            ▼
       ┌──────────┐
       │   Pods   │
       └────┬─────┘
            │
            ▼
     Metrics Server
            │
            ▼
          HPA
       ↙       ↘
   carga ↑    carga ↓
      │          │
      ▼          ▼
  + réplicas  - réplicas
      │          │
      └────┬─────┘
           ▼
       Deployment
           │
           ▼
         Pods

21. Limpar tudo no final

Como usamos dois clusters:

```bash
kind get clusters
```

E podemos simplesmente apagar ambos:

```bash
kind delete cluster --name laboratorio
kind delete cluster --name laboratorio-multi
```

Confira:

```bash
kind get clusters
```

Não deverá aparecer nenhum cluster.

Se quiser remover também a imagem da API:

```bash
docker rmi minha-api:latest
```

Caso receba uma resposta do daemon dizendo que ainda existe um container usando a imagem, use:

```bash
docker image prune -a
```

E confirme com y. Isso vai forçar a destruição da imagem. E para garantir que não existem mais recursos do docker inicializados que não estão sendo utilizados, use:

```bash
docker system prune -a
```

Ao final da simulação, construímos uma pequena infraestrutura Kubernetes capaz de:

Executar uma aplicação em containers;
Criar múltiplas réplicas automaticamente;
Recuperar Pods que foram removidos;
Distribuir Pods entre diferentes Nodes;
Fornecer acesso à aplicação através de um Service;
Monitorar CPU e memória através do Metrics Server;
Aumentar ou diminuir automaticamente o número de réplicas através do HPA.

A arquitetura final pode ser resumida como:

                    USUÁRIO
                       │
                       ▼
                    SERVICE
                       │
          ┌────────────┼────────────┐
          ▼            ▼            ▼
        Pod           Pod          Pod
          │            │            │
          └────────────┼────────────┘
                       │
                   Deployment
                       ▲
                       │
                      HPA
                       ▲
                       │
                Metrics Server
                       │
                       ▼
                 CPU / Memória

A principal conclusão da simulação foi perceber que containers não são necessariamente recursos temporários utilizados apenas durante o desenvolvimento. Em uma aplicação distribuída, eles podem ser as próprias instâncias da aplicação em produção, e o Kubernetes permite administrar automaticamente dezenas, centenas ou milhares dessas instâncias.


