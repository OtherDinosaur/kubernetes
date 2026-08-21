# Arquitetura e conceitos do Kubernetes: experimento prático

> Trabalho prático da disciplina de Gerência de Configuração - UFCA.

Este repositório apresenta um experimento funcional de Kubernetes para demonstrar implantação declarativa, configuração por ambiente, descoberta de serviços, saúde de aplicação, escalabilidade e disponibilidade. A aplicação é uma API HTTP mínima; o foco do trabalho são os manifestos e o ciclo de configuração.

## Objetivos

- compreender como Kubernetes reconcilia o estado desejado de uma aplicação conteinerizada;
- implantar uma API por meio de `Deployment`, `Service` e `Ingress`;
- separar configuração não sigilosa (`ConfigMap`) de segredo (`Secret`);
- demonstrar probes, requests/limits, `HorizontalPodAutoscaler` e `PodDisruptionBudget`;
- manter os artefatos técnicos versionados, documentados e reproduzíveis.

## Arquitetura

```mermaid
flowchart LR
  Client[Cliente] --> Ingress
  Ingress --> Service
  Service --> Pods[Pods da API]
  ConfigMap --> Pods
  Secret --> Pods
  HPA --> Deployment
  Deployment --> Pods
```

## Estrutura do repositório

```text
.
├── app/                 # API HTTP demonstrativa
├── test/                # testes automatizados da API
├── k8s/
│   ├── base/            # recursos reutilizáveis do Kubernetes
│   └── overlays/        # diferenças entre dev e prod com Kustomize
├── scripts/             # preparação de segredos e implantação
├── docs/                # fundamentação, execução, análise e referências
└── .github/workflows/   # pipeline de integração contínua
```

## Início rápido

### 1. Validar a aplicação

```powershell
npm ci
npm run lint
npm test
```

### 2. Construir e implantar em um cluster local

Consulte os pré-requisitos e o passo a passo completo em [docs/02-execucao-e-demonstracao.md](docs/02-execucao-e-demonstracao.md). Em resumo:

```powershell
docker build -t k8s-config-demo:local .
./scripts/prepare-secrets.ps1 -Environment dev
./scripts/deploy.ps1 -Environment dev
kubectl port-forward service/k8s-config-demo 8080:80 -n k8s-lab-dev
```

Depois, abra `http://localhost:8080/api/message`.

> O `secret.env` é criado localmente e ignorado pelo Git. O arquivo de exemplo contém somente dados didáticos; nunca envie credenciais reais ao repositório.

## Documentação

- [Fundamentação e arquitetura](docs/01-fundamentacao.md)
- [Execução e roteiro de demonstração](docs/02-execucao-e-demonstracao.md)
- [Análise crítica e resultados esperados](docs/03-analise-critica.md)
- [Referências técnicas](docs/04-referencias.md)

## Integração contínua

O workflow em `.github/workflows/ci.yml` executa lint, testes automatizados e build da imagem Docker para cada pull request e push na branch `main`.

## Integrantes

Preencher antes da entrega:

| Integrante | Matrícula | Contribuição principal |
| --- | --- | --- |
| Nome do integrante 1 | matrícula | documentação e arquitetura |
| Nome do integrante 2 | matrícula | aplicação e testes |
| Nome do integrante 3 | matrícula | manifestos Kubernetes |
| Nome do integrante 4 | matrícula | CI e validação |
| Nome do integrante 5 | matrícula | pesquisa e apresentação |

## Licença

Material acadêmico. Consulte o docente antes de reutilizar ou distribuir fora do contexto da disciplina.

