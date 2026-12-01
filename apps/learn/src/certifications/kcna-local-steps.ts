const k = 'kubectl --kubeconfig $cfg';
const config = "$cfg = Join-Path ([IO.Path]::GetTempPath()) 'infrasec-kcna.kubeconfig'";
const collectNode = `${k} -n kcna-node get 'nodes,pods' -o json`;
const collectService = `${k} -n kcna-service get 'services,pods,endpointslices' -o json`;

export const localSetup = `${config}
kind create cluster --name infrasec-kcna --config labs/kcna-kind/cluster.yaml --image kindest/node:v1.34.0@sha256:7416a61b42b1662ca6ca89f02028ac133a309a2a30ba309614e8ec94d976dc5a --kubeconfig "$cfg" --wait 120s
${k} get nodes`;

export const localLabs = {
  node: {
    title: 'Cluster local · falha de nó',
    steps: [
      {
        title: 'Posicione a API no primeiro worker',
        hint: 'O segundo worker fica temporariamente indisponível para novos Pods. Confirme Ready e o nome do nó antes de continuar.',
        command: `${k} label node infrasec-kcna-worker infrasec-kcna-worker2 kcna-worker=true --overwrite
${k} cordon infrasec-kcna-worker2
${k} apply -f labs/kcna-kind/node.yaml
${k} -n kcna-node rollout status deployment/api --timeout=180s
${k} -n kcna-node get pods -o wide
${k} uncordon infrasec-kcna-worker2`,
      },
      {
        title: 'Colete o estado inicial',
        hint: 'O comando grava kcna-node-antes.json para importar no campo Antes. Identifique o UID e o nó do Pod que está Ready.',
        command: `${collectNode} | Set-Content -Encoding utf8 (Join-Path ([IO.Path]::GetTempPath()) 'kcna-node-antes.json')`,
      },
      {
        title: 'Pare o worker e acompanhe a reposição',
        hint: 'O Docker para o container que representa o nó. O plano de controle leva um tempo para detectar a perda. A tolerância NoExecute do lab é de 10 s após o taint. Saia do watch com Ctrl+C quando o novo Pod estiver pronto no segundo worker.',
        command: `docker stop infrasec-kcna-worker
${k} get nodes
${k} -n kcna-node get pods -o wide --watch`,
      },
      {
        title: 'Colete a falha e a recuperação da API',
        hint: 'Mantenha o primeiro worker parado até capturar o JSON. Compare o UID, o nó e a condição Ready. O Pod antigo pode continuar visível com deletionTimestamp.',
        command: `${collectNode} | Set-Content -Encoding utf8 (Join-Path ([IO.Path]::GetTempPath()) 'kcna-node-depois.json')`,
      },
      {
        title: 'Reative o worker',
        hint: 'Esta etapa restaura a bancada após a captura. Se quiser repetir, exclua apenas o Deployment api de kcna-node, espere os Pods sumirem e volte à primeira etapa.',
        command: `docker start infrasec-kcna-worker
${k} wait --for=condition=Ready node/infrasec-kcna-worker --timeout=180s`,
      },
    ],
  },
  service: {
    title: 'Cluster local · Service sem endpoints',
    steps: [
      {
        title: 'Crie o workload e o Service',
        hint: 'O Deployment fica pronto e o ClusterIP já existe. O selector inicial procura app=frontend enquanto o Pod tem app=api.',
        command: `${k} apply -f labs/kcna-kind/service.yaml
${k} -n kcna-service rollout status deployment/api --timeout=180s
${k} -n kcna-service get pods --show-labels
${k} -n kcna-service get endpointslices -l kubernetes.io/service-name=portal`,
      },
      {
        title: 'Colete antes e confirme a falha de tráfego',
        hint: 'O comando grava kcna-service-antes.json para importar no campo Antes. O cliente temporário deve falhar ou expirar, mesmo com DNS e ClusterIP presentes. A imagem é a mesma do workload.',
        command: `${collectService} | Set-Content -Encoding utf8 (Join-Path ([IO.Path]::GetTempPath()) 'kcna-service-antes.json')
${k} -n kcna-service run cliente --rm -i --restart=Never --image=nginx:1.28-alpine --command -- wget -T 4 -O - http://portal`,
      },
      {
        title: 'Ajuste o selector após formular a hipótese',
        hint: 'Use o par label/valor que identifica os Pods da API. Trocar o selector permite observar a reconciliação do EndpointSlice no Service existente.',
        command: `${k} -n kcna-service set selector service/portal app=api
${k} -n kcna-service get endpointslices -l kubernetes.io/service-name=portal -o wide`,
      },
      {
        title: 'Valide o tráfego e colete depois',
        hint: 'O wget deve retornar a página padrão do nginx. O último comando grava kcna-service-depois.json para importar no campo Depois. Se o EndpointSlice ainda estiver vazio, aguarde alguns segundos e repita a coleta.',
        command: `${k} -n kcna-service run cliente --rm -i --restart=Never --image=nginx:1.28-alpine --command -- wget -T 4 -O - http://portal
${collectService} | Set-Content -Encoding utf8 (Join-Path ([IO.Path]::GetTempPath()) 'kcna-service-depois.json')`,
      },
    ],
  },
};
