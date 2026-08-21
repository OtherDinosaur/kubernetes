# Análise crítica e resultados esperados

## Como o experimento atende ao tema

O projeto demonstra os principais elementos da arquitetura Kubernetes sem esconder os detalhes em uma plataforma gerenciada: manifestos declarativos, reconciliação por Deployment, descoberta de serviço, configuração por ambiente, saúde de aplicação, escalabilidade e disponibilidade. O Git é a fonte de verdade para a configuração não sensível.

## Comparação de abordagens

| Aspecto | Execução manual de containers | Kubernetes com manifestos deste projeto |
| --- | --- | --- |
| Reprodutibilidade | Depende de comandos e memória de quem executa. | A configuração é versionada e aplicada por `kubectl apply -k`. |
| Escala | Réplicas criadas manualmente. | Deployment mantém réplicas; HPA pode ajustar a quantidade. |
| Descoberta de rede | Portas e endereços precisam ser conhecidos. | Service fornece DNS e balanceia entre Pods prontos. |
| Configuração | Valores tendem a ficar no comando ou na imagem. | ConfigMap e Secret separam configuração da imagem. |
| Recuperação | Exige intervenção após falha. | Controladores reconciliam réplicas; probes orientam o tráfego e reinício. |

## Resultados verificáveis

Após a implantação em um cluster configurado, devem ser observados:

- dois Pods `Running` após o rollout;
- Service e Ingress apontando para a aplicação;
- resposta HTTP com `environment: "development"` no overlay de desenvolvimento;
- `secretConfigured: true`, sem que o token apareça no JSON;
- HPA criado com alvo de 70% de CPU. A coluna de métricas só será preenchida quando o Metrics Server estiver disponível.

## Desafios e limitações

1. **Imagem local:** Kind não enxerga automaticamente imagens do host; por isso a documentação inclui `kind load docker-image`.
2. **Recursos adicionais do cluster:** Ingress e HPA dependem de controller e Metrics Server; os manifestos descrevem o uso, mas não instalam componentes administrativos no cluster.
3. **Gestão de segredos:** o recurso `Secret` não substitui um cofre de segredos. Em produção, RBAC mínimo, criptografia em repouso e rotação são indispensáveis.
4. **Aplicação deliberadamente simples:** a API concentra o experimento nos recursos Kubernetes. Ela não pretende representar um sistema de produção completo.

## Evoluções propostas

- Publicar a imagem no GitHub Container Registry com tags semânticas;
- usar External Secrets para sincronizar um cofre de segredos;
- incluir NetworkPolicy, RBAC e políticas de admissão;
- adicionar métricas de aplicação, logs centralizados e alertas;
- realizar rollout canário ou blue-green em produção.

