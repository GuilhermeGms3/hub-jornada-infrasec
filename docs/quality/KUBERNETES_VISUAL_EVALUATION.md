# Avaliação do Kubernetes Visual

Análise do código e da documentação no commit [d48889e](https://github.com/andrentfs/kubernetes-visual/tree/d48889e7782e6386687cc21ed92ab43061b0cf7e).

**Recomendação: incorporar como complemento visual e simulado da KCNA, em um piloto de duas atividades.** O projeto oferece lições em português, diagramas por etapas, quizzes KCNA/KCSA e um simulador de falha de nó com avanço e retorno no tempo. As trilhas CKA, CKAD e CKS são mapas de estudo. [README em português](https://github.com/andrentfs/kubernetes-visual/blob/main/README.pt-BR.md)

| Atividade | O que o aluno faria no Hub | Como verificar |
|---|---|---|
| Falha de nó | Prever o efeito sobre os Pods, parar um nó e comparar a linha do tempo com a previsão. | Explicar a diferença entre perda de comunicação, marcação NotReady e reposição de um Pod gerenciado. Tratar os tempos do cenário como parâmetros. |
| Service sem endpoints | Ler o diagrama Service → selector → Pods. Usar um exercício autoral complementar com rótulos incompatíveis. | Escolher a correção e comparar endpoints antes/depois. Em cluster descartável, coletar a saída de kubectl para Services e EndpointSlices. |

O terminal deriva respostas de um estado determinístico por cena. É adequado para interpretar saídas conhecidas e explicar relações entre recursos. Prática de escrita de manifestos, admission, controladores, DNS e comportamento sob falhas em cluster real exige uma bancada complementar. O CI do upstream valida o esquema de exemplos YAML com kubeconform. O teste de esquema não demonstra que um cenário completo converge. [Arquitetura](https://github.com/andrentfs/kubernetes-visual/blob/main/docs/ARCHITECTURE.md) · [Validação de manifestos](https://github.com/andrentfs/kubernetes-visual/blob/main/docs/adr/ADR-006-kubeconform.md)

Para o piloto, fixar o commit e servir os recursos do simulador em um caminho isolado, com links de retorno às semanas da KCNA. Manter objetivo, explicação, exercício e correção no roteiro do Hub. Conferir idioma, teclado, mobile, abertura por subdiretório, acessos de rede e isolamento de progresso antes de publicar. O upstream usa scripts clássicos e armazenamento próprio no navegador. Um iframe isolado precisa passar por esses testes antes da adoção. Integrar um módulo React autoral inspirado no cenário é alternativa se a integração do simulador inteiro tiver custo alto. Jamais solicitar kubeconfig no navegador para esse piloto. [Arquitetura do simulador](https://github.com/andrentfs/kubernetes-visual/blob/main/docs/adr/ADR-004-simulation-engine.md)

Licenças verificadas: MIT para código e CC BY 4.0 para conteúdo educacional, cenas e manifestos identificados. Preservar o aviso MIT, atribuir a André Luiz, vincular a CC BY 4.0 e indicar adaptações. Manter os quizzes do upstream identificados como material complementar quando usados. [MIT](https://github.com/andrentfs/kubernetes-visual/blob/main/LICENSE) · [Licença do conteúdo](https://github.com/andrentfs/kubernetes-visual/blob/main/LICENSE-CONTENT.md)

Esta entrega é uma avaliação de adoção. O Hub ainda não inclui código ou conteúdo do upstream. A execução do terminal em cluster real permanece fora das capacidades documentadas do upstream.

A publicação oficial respondeu HTTP 200 durante a avaliação. Os fluxos interativos do upstream e o CI independente ficaram fora da verificação executada.
