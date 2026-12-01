# KCNA em um cluster kind local

Os passos e a correção estão no Guia de certificações → KCNA. Abra **Falha de nó** na semana 4 ou **Service sem endpoints** na semana 5. A seção de cluster local mostra os comandos PowerShell, executados a partir da raiz do Hub. São necessários Docker com engine Linux, kind e kubectl.

- `cluster.yaml` define um control plane e dois workers.
- `node.yaml` cria um Deployment em namespace dedicada. As tolerâncias de 10 segundos reduzem o tempo do exercício e são contadas após o taint. O tempo de detecção da perda do nó vem do cluster.
- `service.yaml` cria um Deployment e um Service ClusterIP cujo selector inicial procura outro label.

A criação usa `--kubeconfig` para escrever no diretório temporário, fora do repositório. Os comandos de coleta gravam os JSONs de antes e depois em `%TEMP%`. No Hub, selecione os arquivos em **Importar e corrigir evidências**. A análise acontece no navegador e guarda apenas a data e os critérios da última correção, inclusive no backup. A página da certificação dá acesso às correções salvas.

## Validação em Kubernetes 1.34.0

Executado em Windows com Docker Desktop, kind 0.30.0 e kubectl 1.34.1. A tentativa de pré-carregar nginx pelo host falhou por um digest ausente no arquivo importado. O fluxo do Hub usa o download pelos nós, que funcionou.

- **Falha de nó.** O worker passou de Ready a NotReady com taint unreachable. O taint manager marcou o Pod original para remoção. O ReplicaSet criou outro Pod, que ficou pronto no segundo worker com UID diferente. O Pod antigo em Terminating ainda mostrava 1/1 na coleta, que pode refletir o último estado reportado pelo kubelet. A correção ignora Pods marcados para exclusão. O primeiro worker voltou a Ready após reinício.
- **Service.** A API estava pronta, o Service tinha ClusterIP e seu EndpointSlice estava vazio. O wget ao nome do Service recebeu conexão recusada. Depois de ajustar o selector, o EndpointSlice ganhou o IP do Pod pronto e o wget retornou a página do nginx no mesmo ClusterIP.
- **Correção.** As duas duplas de JSONs coletadas ao vivo foram coladas no Hub via Playwright em tela mobile. Os três critérios de cada bancada passaram.

O cluster de validação ficou ativo com os três nós Ready. Os workloads de teste foram removidos para que os roteiros comecem do estado inicial. A interface inclui o comando para encerrar a bancada.

[Quick start do kind](https://kind.sigs.k8s.io/docs/user/quick-start/) · [Taints e tolerâncias](https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/) · [EndpointSlices](https://kubernetes.io/docs/concepts/services-networking/endpoint-slices/)
