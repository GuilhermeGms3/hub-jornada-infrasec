type Question = [prompt: string, correct: string[], distractors: string[], explanation: string];
type Challenge = [id: string, objective: string, week: number, exam: Question, review: Question];

const cases: Challenge[] = [
  [
    'optics',
    '1.1',
    1,
    [
      'Uma porta óptica fica flapping após mudar para um caminho mais longo. Quais duas evidências ajudam a testar perda óptica?',
      ['Potência RX e limites do transceptor', 'Tipo de fibra e comprimento do caminho'],
      ['Concessões no servidor DHCP', 'Métrica OSPF da rede remota'],
      'Potência recebida e orçamento do enlace testam a hipótese física.',
    ],
    [
      'O receptor mostra potência abaixo do mínimo. Qual hipótese avaliar primeiro?',
      ['Atenuação no enlace óptico'],
      ['Wildcard de ACL', 'Redundância do gateway'],
      'Inspecione orçamento óptico, conectores, transceptores e fibra.',
    ],
  ],
  [
    'virtual',
    '1.2',
    9,
    [
      'Dois workloads precisam de kernels diferentes no mesmo host. Qual solução satisfaz essa condição?',
      ['Duas VMs com sistemas convidados distintos'],
      ['Dois contêineres do mesmo kernel', 'Duas VLANs por si só'],
      'O hipervisor permite que cada VM tenha seu próprio kernel convidado.',
    ],
    [
      'Por que dois contêineres Linux normalmente compartilham a versão do kernel?',
      ['Eles usam o kernel do host que os executa'],
      ['O gateway impõe a versão do kernel', 'Eles compartilham uma ACL de saída'],
      'Os processos ficam isolados, mas usam o kernel do ambiente que roda os contêineres.',
    ],
  ],
  [
    'prefix',
    '1.3',
    2,
    [
      'Um PC é 192.0.2.46/28. Quais dois endereços são destinos unicast locais nessa sub-rede?',
      ['192.0.2.33', '192.0.2.45'],
      ['192.0.2.32', '192.0.2.47'],
      'A rede é .32, o broadcast é .47 e hosts vão de .33 a .46.',
    ],
    [
      'Qual endereço é o broadcast de 198.51.100.80/28?',
      ['198.51.100.95'],
      ['198.51.100.94', '198.51.100.96'],
      'O próximo bloco começa em .96, logo .95 encerra o bloco atual.',
    ],
  ],
  [
    'ipv6-ra',
    '1.4',
    3,
    [
      'O host tem IPv6 global, mas sem rota default. Quais duas observações ajudam a isolar a causa?',
      ['Captura de Router Advertisements no enlace', 'Tabela de rotas IPv6 do host'],
      ['Contador NAT IPv4', 'Prioridade MX'],
      'O RA pode anunciar o roteador padrão; compare anúncio e rota instalada.',
    ],
    [
      'O RA anuncia um prefixo válido e Router Lifetime igual a zero. O que esperar desse anúncio?',
      ['Ele não oferece o emissor como roteador padrão'],
      ['Ele impõe uma rota padrão', 'Ele converte link-local em IPv4'],
      'O tempo de vida de roteador controla o uso do emissor como roteador padrão.',
    ],
  ],
  [
    'relay',
    '1.7',
    2,
    [
      'DISCOVER chega à SVI e o servidor responde a outras VLANs. O helper aponta para um IP antigo. Qual ajuste testar?',
      ['Atualizar o relay na interface dos clientes'],
      ['Mudar a prioridade STP', 'Aumentar o lease na estação'],
      'O relay permite que a solicitação da VLAN alcance o servidor correto.',
    ],
    [
      'A solicitação chega ao DHCP pelo relay, mas o servidor não seleciona pool. Qual informação comparar?',
      ['Rede indicada pelo relay e escopo disponível'],
      ['Root ID e Bridge ID', 'VRID e portas TCP'],
      'O servidor precisa associar o pedido ao escopo da rede do cliente.',
    ],
  ],
  [
    'root',
    '2.5',
    5,
    [
      'Associe as duas ações aos sintomas corretos em portas diferentes.',
      ['BPDU Guard na borda que recebe BPDU', 'Root Guard no downlink que recebe BPDU superior'],
      ['PortFast em todos os uplinks', 'Loop Guard para reduzir potência óptica'],
      'A borda deve reagir à presença de BPDU. O downlink não deve aceitar uma nova raiz.',
    ],
    [
      'O uplink alternativo para de receber BPDUs embora o link continue up. Qual recurso trata essa condição?',
      ['Loop Guard'],
      ['Root Guard por BPDU superior', 'DHCP snooping'],
      'Loop Guard evita promoção indevida após perder BPDUs esperadas.',
    ],
  ],
  [
    'voice',
    '2.2',
    4,
    [
      'Um PC funciona atrás de um telefone IP, mas o telefone está na VLAN de dados. Quais configurações conferir?',
      ['VLAN de voz da porta', 'VLAN de acesso usada pelos dados do PC'],
      ['Router ID OSPFv3', 'Pool de endereços PAT'],
      'Voz e dados podem usar VLANs distintas na mesma porta de acesso.',
    ],
    [
      'Um AP recebe dados, mas não liga via PoE na porta nova. Qual evidência verificar primeiro?',
      ['Potência disponível e estado PoE da porta'],
      ['Route distinguisher', 'Nenhum contador além de NAT'],
      'A alimentação elétrica deve ser verificada pelas informações de PoE.',
    ],
  ],
  [
    'discovery',
    '2.3',
    4,
    [
      'Diagrama liga Gi1/0/24 de SW1 a Gi1/0/1 de SW2. O LLDP anuncia Gi1/0/7 como porta remota. Qual ação valida o desenho?',
      ['Comparar vizinhança nas duas pontas e corrigir a porta documentada'],
      ['Trocar a VLAN nativa antes da coleta', 'Desenhar um roteador intermediário'],
      'A evidência de vizinhança confronta as portas físicas documentadas.',
    ],
    [
      'A tabela LLDP está vazia em uma porta up. Qual conclusão é justificada?',
      ['Ainda é preciso verificar se LLDP está habilitado e se o vizinho anuncia'],
      ['O cabo obrigatoriamente está rompido', 'O prefixo IPv4 obrigatoriamente está errado'],
      'Ausência de anúncio não comprova ausência de vizinho.',
    ],
  ],
  [
    'trunk-lacp',
    '2.1.c',
    5,
    [
      'O Port-channel encaminha sobre um membro, mas o outro está suspenso. Quais verificações são úteis?',
      ['Modo de negociação das duas pontas', 'Consistência de VLAN e tipo de porta dos membros'],
      ['Ordem de registros DNS MX', 'Pool DHCP dos convidados'],
      'A saída distingue falha de negociação e atributos incompatíveis.',
    ],
    [
      'Qual ajuste permite que duas interfaces LACP passive iniciem negociação?',
      ['Colocar pelo menos uma ponta em active'],
      ['Aumentar a prioridade OSPF', 'Usar native VLAN diferente em cada lado'],
      'Passive responde, mas não inicia negociação.',
    ],
  ],
  [
    'capture',
    '2.4',
    4,
    [
      'Ping ao gateway funciona. A estação envia SYN ao servidor e a captura no caminho de retorno não vê SYN-ACK. Qual próximo passo tem mais valor?',
      ['Conferir se o servidor recebeu SYN e se tem rota de volta'],
      ['Assumir que HTTPS funciona só pelo ping', 'Trocar o root bridge'],
      'Compare capturas e roteamento para separar falha no caminho de ida, servidor e retorno.',
    ],
    [
      'Qual verificação compara a rota de retorno para duas redes de origem pelo próprio roteador?',
      ['Ping estendido selecionando a origem'],
      ['Somente o estado físico da porta', 'Somente a tabela de vizinhos LLDP'],
      'Alterar a origem deixa explícito qual caminho de retorno está sendo testado.',
    ],
  ],
  [
    'longest',
    '3.1',
    3,
    [
      'A tabela tem 10.20.0.0/16 por OSPF e 10.20.42.0/24 estática. Para 10.20.42.50, qual entrada encaminha?',
      ['10.20.42.0/24'],
      ['10.20.0.0/16 por ser OSPF', 'A rota default'],
      'O encaminhamento escolhe o prefixo correspondente mais longo.',
    ],
    [
      'Duas fontes oferecem o mesmo /24. Qual campo compara fontes para instalação na tabela Cisco?',
      ['Distância administrativa'],
      ['Número da porta TCP', 'Comprimento do cabo'],
      'Para o mesmo prefixo, distância administrativa compara a preferência entre fontes de rota.',
    ],
  ],
  [
    'floating',
    '3.2',
    3,
    [
      'Quais condições deixam uma rota estática flutuante realmente apta para contingência?',
      [
        'Distância maior do que a rota primária para o mesmo prefixo',
        'Next hop de contingência resolvível',
      ],
      ['Distância menor que a primária', 'Wildcard /28 em ACL padrão'],
      'Distância evita tomar o lugar da primária; resolubilidade permite instalar a rota na falha.',
    ],
    [
      'Uma rota de contingência está instalada mesmo com a primária presente para o mesmo prefixo. Qual parâmetro comparar?',
      ['Distância administrativa das duas rotas'],
      ['Número da VLAN nativa', 'TTL inicial do DNS'],
      'A rota flutuante deve perder a preferência enquanto a primária está válida.',
    ],
  ],
  [
    'ospf-bcast',
    '3.3',
    6,
    [
      'Em Ethernet broadcast com DR/BDR eleitos, dois DROther permanecem em 2-Way entre si. Qual leitura é correta?',
      ['Pode ser normal; confira adjacências Full com DR/BDR'],
      ['Todos os vizinhos têm de ficar Full entre si', 'Há falha de PAT'],
      'Na rede broadcast a eleição limita quais pares exigem adjacência completa.',
    ],
    [
      'Um roteador novo com prioridade maior ingressa na LAN OSPF após a eleição. O que ocorre sem nova eleição?',
      ['O DR atual permanece'],
      ['O novo roteador sempre preempta', 'O BDR vira roteador IPv6 link-local'],
      'A eleição DR/BDR não é preemptiva.',
    ],
  ],
  [
    'gateway-state',
    '3.4',
    6,
    [
      'Quais informações confirmam se um grupo de redundância atende os hosts?',
      ['Gateway virtual configurado nos hosts', 'Estados e IP virtual observados nos roteadores'],
      ['Endereço do servidor DNS público', 'Registros de múltiplas VLANs irrelevantes'],
      'O grupo precisa oferecer o endereço usado pelos hosts e ter estados coerentes.',
    ],
    [
      'VRRP está operacional, mas os hosts apontam para o IP físico de R1. Qual ajuste preserva failover?',
      ['Usar o endereço virtual como gateway dos hosts'],
      ['Apagar o anúncio de R2', 'Desabilitar a interface LAN de R1 permanentemente'],
      'A redundância só atende o tráfego enviado ao gateway virtual.',
    ],
  ],
  [
    'arp-snooping',
    '4.7',
    8,
    [
      'Quais verificações ajudam a diagnosticar um cliente DHCP legítimo bloqueado por DAI?',
      ['Binding IP/MAC/VLAN/porta do DHCP snooping', 'Contadores e logs de inspeção ARP'],
      ['Tipo de registro MX', 'Prioridade OSPF da WAN'],
      'DAI usa bindings para validar ARP nas portas não confiáveis.',
    ],
    [
      'Um cliente com IP estático está numa porta não confiável e precisa continuar operando com DAI. Qual abordagem atende?',
      ['Autorizar a associação legítima pela política de inspeção ARP'],
      ['Tornar todas as portas confiáveis', 'Desativar snooping e ignorar DAI'],
      'Entradas autorizadas explícitas permitem tratar hosts estáticos sem abrir todas as portas.',
    ],
  ],
  [
    'ra-storm',
    '4.7',
    8,
    [
      'Quais duas correspondências entre controle e requisito estão corretas?',
      [
        'RA Guard para restringir anúncios IPv6 em portas de host',
        'Storm control para limitar rajadas da classe broadcast',
      ],
      ['PortFast para autenticar ARP', 'DHCP snooping para limitar MAC por porta'],
      'Cada proteção se aplica a uma classe de evento diferente.',
    ],
    [
      'Qual proteção limita quantos endereços MAC seguros podem aparecer na mesma porta?',
      ['Port security'],
      ['RA Guard', 'Root Guard'],
      'Port security aplica política de aprendizagem e violação de MACs.',
    ],
  ],
  [
    'ipv4-filters',
    '4.6',
    8,
    [
      'Quais duas características permitem escolher a ACL correta?',
      ['ACL padrão testa endereço IPv4 de origem', 'ACL estendida pode testar destino e porta TCP'],
      ['ACL nomeada é sempre estendida', 'ACL numerada não tem negação implícita'],
      'Forma de identificação e campos filtrados são decisões distintas.',
    ],
    [
      'Uma ACL numerada padrão bloqueia origem legítima fora do destino protegido. Qual aspecto rever primeiro?',
      ['Interface e direção de aplicação'],
      ['Porta TCP da regra padrão', 'Tempo de lease da estação'],
      'Como a ACL padrão só compara origem, a posição da aplicação delimita seu impacto.',
    ],
  ],
  [
    'file-copy',
    '4.2',
    7,
    [
      'Antes de transferir uma configuração via SCP, quais duas verificações pertencem ao fluxo seguro?',
      [
        'Confirmar identidade do servidor de destino',
        'Validar arquivo transferido e tratar conteúdo sensível',
      ],
      ['Abrir firewall para qualquer origem', 'Divulgar a senha em syslog'],
      'Confirme o destino e a integridade sem expor dados administrativos.',
    ],
    [
      'Uma cópia SFTP termina com sucesso. Qual observação ainda valida a integridade do artefato?',
      ['Comparar o hash esperado com o do arquivo recebido'],
      ['Consultar a VLAN nativa', 'Trocar para TFTP'],
      'Transferência concluída não substitui comparação com o artefato esperado.',
    ],
  ],
  [
    'dns-ops',
    '4.4',
    7,
    [
      'Quais registros consultar para entender o destino do correio e o nome reverso do IP desse destino?',
      ['MX', 'PTR'],
      ['NS apenas', 'CNAME por regra'],
      'MX orienta entrega e PTR atende consulta reversa.',
    ],
    [
      'Um site acessa por IPv4, mas clientes preferindo IPv6 falham. Qual registro do nome comparar primeiro com o IPv6 esperado?',
      ['AAAA'],
      ['MX', 'PTR'],
      'AAAA retorna o endereço IPv6 associado ao nome.',
    ],
  ],
  [
    'ai-check',
    '5.2',
    11,
    [
      'Quais duas instruções tornam um pedido de diagnóstico a um assistente verificável?',
      [
        'Usar saídas sanitizadas e citar a linha que apoia cada hipótese',
        'Separar observações, inferências e próximos testes',
      ],
      ['Enviar credenciais reais', 'Executar qualquer ajuste sem revisão'],
      'Um prompt operacional dá contexto, formato e limites de dados.',
    ],
    [
      'O assistente sugere uma troca de rota sem evidência de encaminhamento. O que fazer?',
      ['Conferir a tabela e o caminho antes de aceitar a hipótese'],
      ['Aplicar porque a resposta é confiante', 'Excluir o gateway padrão'],
      'O operador valida a recomendação com observações do ambiente.',
    ],
  ],
  [
    'snmp-syslog',
    '5.4',
    10,
    [
      'Quais duas associações estão corretas?',
      [
        'Polling SNMP consulta contadores',
        'Facility de syslog indica origem ou categoria da mensagem',
      ],
      ['Severidade de syslog seleciona next hop', 'Trap substitui o histórico de métricas'],
      'As duas ferramentas dão visões complementares de estado e eventos.',
    ],
    [
      'Qual informação ajuda a distinguir gravidade de origem ao analisar syslog?',
      ['Severidade e facility são campos distintos'],
      ['A porta Ethernet contém a severidade', 'O IP virtual define a facility'],
      'A severidade classifica importância; a facility identifica a origem ou categoria.',
    ],
  ],
  [
    'automation',
    '5.5',
    10,
    [
      'Quais passos pertencem a uma coleta Ansible controlada?',
      [
        'Limitar o inventário aos equipamentos previstos',
        'Validar a saída esperada por equipamento',
      ],
      ['Copiar credenciais no resultado', 'Usar um grupo global sem conferência'],
      'Inventário e verificação definem escopo e evidência de execução.',
    ],
    [
      'Uma tarefa de inspeção termina sem erro em um equipamento. O que demonstra que o estado atende ao requisito?',
      ['Uma condição que valida a saída observada'],
      ['Apenas a ausência de erro na execução', 'A presença de mais equipamentos no inventário'],
      'Executar um comando e verificar o estado resultante são etapas distintas.',
    ],
  ],
];

function question([prompt, expected, distractors, explanation]: Question) {
  const options = [...expected, ...distractors].map((text, index) => ({
    id: 'abcd'[index],
    text,
  }));
  return {
    prompt,
    options,
    explanation,
    correct: options
      .slice(0, expected.length)
      .map((option) => option.id)
      .join(''),
    selectionCount: expected.length,
  };
}

export const ccnaChallengeBank = cases.map(([id, objective, week, exam, review]) => ({
  id: 'ccna-challenge-' + id,
  objective,
  week,
  exam: question(exam),
  review: question(review),
}));
