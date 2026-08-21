# Fundamentação: arquitetura e conceitos

## Problema

Configurar containers manualmente cria diferenças entre máquinas, ambientes e versões. Kubernetes trata a configuração declarada em manifestos como estado desejado: os controladores reconciliam continuamente o estado atual do cluster com esse estado desejado. Isso torna as alterações revisáveis pelo Git e reproduzíveis.

## Arquitetura do experimento

```mermaid
flowchart LR
  U[Cliente] --> I[Ingress nginx]
  I --> S[Service ClusterIP]
  S --> D[Deployment]
  D --> P1[Pod API]
  D --> P2[Pod API]
  CM[ConfigMap] --> D
  SEC[Secret] --> D
  HPA[HPA] --> D
```

| Recurso | Papel no experimento |
| --- | --- |
| Namespace | Isola os ambientes `k8s-lab-dev` e `k8s-lab-prod`. |
| Deployment | Mantém duas réplicas da API e permite atualização declarativa. |
| Service | Oferece um ponto estável de acesso aos Pods. |
| Ingress | Encaminha HTTP para o Service em `k8s-demo.local`. Requer um Ingress Controller. |
| ConfigMap | Injeta mensagem, versão e ambiente sem reconstruir a imagem. |
| Secret | Injeta o token de demonstração sem expô-lo na resposta da API. |
| Probes | Evitam tráfego para Pods não prontos e reiniciam containers não saudáveis. |
| HPA | Escala entre 2 e 5 réplicas conforme uso médio de CPU. |
| PDB | Preserva pelo menos um Pod em interrupções voluntárias. |

## Decisões técnicas

- **`apps/v1` e `autoscaling/v2`:** APIs estáveis para Deployment e HPA.
- **Requests e limits:** o HPA baseado em utilização de CPU precisa do request de CPU para calcular a porcentagem-alvo.
- **Kustomize:** separa a base reutilizável das diferenças de desenvolvimento e produção, sem duplicar manifestos.
- **Segredo fora do Git:** `secret.env` é ignorado. O arquivo de exemplo contém somente valor didático e nunca deve receber credencial verdadeira.

## Limites conscientes

O `Secret` do Kubernetes é codificado em base64, não criptografado automaticamente. Para produção, deve-se habilitar criptografia em repouso no cluster, controlar RBAC e, preferencialmente, integrar um cofre de segredos. O HPA também requer o Metrics Server ativo; o Ingress requer um controller compatível.

