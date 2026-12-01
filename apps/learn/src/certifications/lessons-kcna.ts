import { lesson as l } from './authoring';
export const kcnaLessons = [
  l(
    'kcna-node-failure',
    'Falha de nó: detectar, retirar e repor',
    [
      'O kubelet renova um Lease para sinalizar que o nó continua alcançável. Quando a renovação para, o plano de controle precisa de tempo para distinguir atraso de perda de comunicação. Durante essa janela, um destino anunciado pode falhar mesmo que o estado observado ainda pareça Ready.',
      'Quando o plano de controle reconhece a perda, a condição Ready pode ficar Unknown para um nó inalcançável. O simulador resume essa situação como NotReady. Endpoints associados podem deixar de estar prontos para tráfego. Isso é diferente de remover imediatamente o objeto Pod.',
      'Em seguida, a tolerância ao taint NoExecute determina quando os Pods afetados se tornam elegíveis à remoção. Um ReplicaSet pode criar outro Pod, e o scheduler escolhe onde colocá-lo. O mesmo Pod não muda de nó. Readiness do substituto é uma etapa posterior. Os tempos da bancada são valores do modelo, sujeitos a configuração e condições no cluster real.',
    ],
    '0 s: três réplicas prontas da API\n1 s: nó deixa de renovar Lease\n51 s: condição observada muda\n351–356 s: réplica é reposta e fica pronta',
    [
      'A ausência de Lease leva a uma mudança observada depois de uma janela.',
      'O Service deixa de considerar pronto o endpoint afetado antes de voltar a três réplicas prontas.',
      'A nova réplica tem outra identidade e pode ser agendada em outro nó.',
    ],
    'Detecção, retirada do tráfego e reposição são eventos diferentes.',
    'Registre a previsão na bancada e compare os instantes 1, 51, 351 e 356. Identifique o nó e os nomes dos Pods afetado e substituto.',
    'Volte para 1 s e depois para 51 s. Compare a contagem de endpoints prontos com a de destinos anunciados que falham.',
    'Um nó ficou inalcançável. Qual sequência explica a recuperação de uma API gerenciada por Deployment?',
    [
      [
        'O scheduler move o mesmo Pod antes de o nó perder a condição Ready.',
        'Um Pod fica vinculado ao nó para o qual foi agendado. A recuperação pode criar outro Pod.',
      ],
      [
        'O plano de controle detecta a perda, a réplica é reposta após a etapa de tolerância e o novo Pod precisa ficar pronto.',
        'Detecção, remoção, agendamento e disponibilidade para tráfego são etapas distintas.',
      ],
      [
        'O Service cria uma réplica assim que o seu ClusterIP para de responder.',
        'Service mantém descoberta e encaminhamento. O ReplicaSet mantém réplicas.',
      ],
    ],
    1,
    'https://kubernetes.io/docs/concepts/architecture/nodes/',
    'InfraSec · adaptação didática de Kubernetes Visual, por André Luiz · CC BY 4.0',
  ),
  l(
    'kcna-service-endpoints',
    'Service sem endpoints: diagnosticar selector e readiness',
    [
      'Um Service com selector encontra Pods no mesmo namespace que satisfaçam os pares de labels configurados. O controlador atualiza EndpointSlices com base nesses Pods. A existência de ClusterIP ou um nome resolvendo no DNS não comprova que há destinos prontos.',
      'Primeiro compare selector e labels. Se não houver Pods correspondentes, revise o vínculo entre Service e workload. Quando houver correspondência, confira condições dos endpoints e readiness dos Pods. Nesta bancada, que usa o comportamento padrão sem publishNotReadyAddresses, o Pod sem readiness aparece como selecionado, mas não pronto para receber tráfego normal.',
      'Uma porta incorreta pode causar conexão recusada mesmo com endpoints prontos. Compare port, targetPort e o listener da aplicação só depois de confirmar os destinos. Um endpoint pronto de outro workload também é erro: valide a identidade da aplicação que responde.',
    ],
    'Service: checkout\nselector: app=loja\nPods prontos: checkout-1 e checkout-2 com app=checkout\nEndpointSlices: sem destinos',
    [
      'O IP virtual existe independentemente de Pods correspondentes.',
      'O selector app=loja não encontra os Pods app=checkout.',
      'A correção deve ligar checkout aos Pods que realmente oferecem o serviço e confirmar a resposta.',
    ],
    'A evidência aponta para selector incompatível.',
    'Na bancada, inspecione as saídas e teste um selector. Anote o que acontece quando há um destino pronto que pertence ao workload errado.',
    'Compare a chave e o valor completos de cada label e, em seguida, confira readiness e identidade da aplicação.',
    'O Service seleciona dois Pods da API, mas apenas um está Ready. O que esperar com a configuração padrão?',
    [
      [
        'Os dois destinos recebem tráfego normal porque o selector deu match.',
        'Seleção e readiness são condições distintas.',
      ],
      [
        'O Pod sem readiness impede que o outro receba tráfego.',
        'Comportamento padrão permite usar o endpoint pronto restante.',
      ],
      [
        'O Pod pronto pode receber tráfego e o outro aparece como não pronto no EndpointSlice.',
        'O selector inclui ambos e a condição ready diferencia os destinos elegíveis.',
      ],
    ],
    2,
    'https://kubernetes.io/docs/concepts/services-networking/service/',
    'InfraSec · adaptação didática de Kubernetes Visual, por André Luiz · CC BY 4.0',
  ),
];
