## Como reproduzir a simulação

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

docker-kubernetes-simulacao/
│
├── app.py
├── requirements.txt
└── Dockerfile

### Construir a imagem

No terminal bash, digite: 
 
`docker build -t minha-api .`

Agora temos uma imagem Docker. Uma imagem é como o molde da nossa aplicação, e o container é uma instância criada a partir desse molde.

### Criando o primeiro container

Ainda no bash, execute: 

`docker run -p 5000:5000 --name api-1 minha-api`

Abrindo no navegador o link `http://localhost:5000`, você deverá receber a frase "Olá! Eu sou uma API rodando em um container."

E `http://localhost:5000/info` deverá retornar algo parecido com:

{
    "mensagem": "Requisição atendida!",
    "container": "algum-id"
}

## Entra o Kubernetes

Agora que uma imagem foi criada e um container de exemplo foi testado, podemos iniciar a simulação de Kubernetes.

1. Criação do cluster com Kind

Primeiramente, instalamos o Kind (Kubernetes IN Docker) e criamos um cluster Kubernetes local:

kind create cluster --name laboratorio

O Kind utiliza containers Docker para representar os Nodes do cluster.

A partir desse momento, nossa aplicação deixou de ser executada apenas diretamente pelo Docker e passou a ser administrada pelo Kubernetes.

2. Deployment da aplicação

Utilizamos um Deployment para informar ao Kubernetes como nossa API deveria ser executada.

Inicialmente, configuramos algumas réplicas da API:

replicas: 3

O Kubernetes então criou os Pods correspondentes.

A principal ideia observada foi que não precisávamos criar cada container manualmente. Em vez disso, declaramos o estado desejado:

"Quero três réplicas da minha aplicação."

O Kubernetes ficou responsável por criar e manter essas réplicas.

3. Teste de recuperação de Pods

Removemos manualmente um dos Pods:

kubectl delete pod <nome-do-pod>

O Kubernetes percebeu que o número de réplicas existentes havia ficado abaixo do desejado e criou automaticamente um novo Pod.

Isso demonstrou o princípio de reconciliação do Kubernetes:

Estado desejado: 3 Pods
Estado atual:    2 Pods
                     ↓
              Kubernetes cria 1 Pod
                     ↓
Estado atual:    3 Pods
4. Criação de um Service

Criamos um Service do tipo NodePort para fornecer um ponto de acesso estável à aplicação:

Usuário
   ↓
Service
   ↓
Pods

Isso resolveu um problema importante: os Pods são temporários e seus endereços podem mudar, mas o Service fornece um endereço estável para acessar as réplicas.

Também utilizamos:

kubectl port-forward service/minha-api 5000:5000

para acessar a API através do Codespace.

5. Escalonamento manual

Alteramos o número de réplicas do Deployment para observar o Kubernetes criar várias instâncias da aplicação.

Por exemplo:

replicas: 10

O Kubernetes criou automaticamente os dez Pods.

Também experimentamos valores maiores para demonstrar que uma aplicação pode possuir dezenas ou centenas de instâncias sem que cada uma represente um projeto diferente.

A ideia foi:

Uma aplicação
     ↓
Deployment
     ↓
Várias réplicas
     ↓
Vários Pods
     ↓
Containers
6. Cluster com múltiplos Nodes

Criamos um segundo cluster Kind utilizando um arquivo de configuração:

kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4


nodes:
  - role: control-plane
  - role: worker
  - role: worker

Assim, nosso novo cluster possuía:

1 Node control-plane
2 Nodes worker

A arquitetura passou a ser:

             Cluster
                │
       ┌────────┼────────┐
       ↓        ↓        ↓
 Control-plane Worker  Worker

Depois colocamos nossa aplicação nesse novo cluster e observamos que os Pods eram distribuídos entre os diferentes Nodes.

Utilizamos:

kubectl get pods -o wide

para visualizar em qual Node cada Pod estava sendo executado.

7. Simulação de falha de um Node

Como cada Node do Kind é representado por um container Docker, conseguimos simular a falha de um Node:

docker stop laboratorio-multi-worker

Isso permitiu observar a ideia de tolerância a falhas do Kubernetes.

Em um ambiente real, diferentes Nodes representam máquinas distintas. Portanto, a perda de uma máquina não precisa significar a perda completa da aplicação, pois suas réplicas podem estar distribuídas entre outros Nodes.

8. Instalação do Metrics Server

Para permitir que o Kubernetes acompanhasse o consumo de recursos dos Pods, instalamos o Metrics Server.

Depois de resolver o problema de certificado do ambiente Kind, conseguimos executar:

kubectl top pods

e:

kubectl top nodes

Assim, passamos a visualizar informações como:

CPU
Memória

dos Pods e Nodes.

O Metrics Server forneceu as métricas que seriam utilizadas posteriormente pelo autoscaling.

9. Criação do Horizontal Pod Autoscaler

Criamos um HorizontalPodAutoscaler (HPA) configurado para monitorar o uso de CPU:

minReplicas: 2
maxReplicas: 10

com uma utilização média desejada de:

averageUtilization: 50

Assim, o Kubernetes recebeu uma regra semelhante a:

"Mantenha entre 2 e 10 réplicas e tente manter a utilização média de CPU em aproximadamente 50%."

10. Geração de carga

Por fim, geramos requisições continuamente para nossa API para aumentar a carga.

O HPA passou a observar as métricas fornecidas pelo Metrics Server:

Carga
  ↓
CPU dos Pods
  ↓
Metrics Server
  ↓
HPA

Quando a carga aumenta, o HPA pode aumentar o número de réplicas:

2 Pods
   ↓
6 Pods
   ↓
10 Pods

Quando a carga diminui, o processo ocorre no sentido contrário:

10 Pods
   ↓
6 Pods
   ↓
2 Pods
Resultado final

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


