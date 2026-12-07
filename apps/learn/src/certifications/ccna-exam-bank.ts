import { ccnaChallengeBank } from './ccna-challenge-bank';

type Item = [
  prompt: string,
  correct: string,
  distractor: string,
  distractor2: string,
  explanation: string,
];
type Pair = [objective: string, week: number, exam: Item, review: Item];

const pairs: Pair[] = [
  [
    '1.1',
    1,
    [
      'Um enlace de cobre registra CRC crescente somente sob carga. O switch está full duplex, o host está half. Qual hipótese testar primeiro?',
      'Divergência de duplex',
      'Gateway incorreto',
      'Cache DNS vencido',
      'Compare a negociação nos dois lados. O erro de enlace antecede roteamento e resolução de nomes.',
    ],
    [
      'Após troca de cabo, ambos os lados negociam full duplex, mas o CRC continua subindo. Qual próxima evidência ajuda a isolar o problema?',
      'Comparar os contadores por interface e testar um cabo conhecido',
      'Trocar o servidor DNS',
      'Alterar a rota default',
      'Variação de CRC durante um teste controlado aponta para o caminho físico ou interface.',
    ],
  ],
  [
    '1.3',
    2,
    [
      'O host 172.20.47.9/20 vai enviar a 172.20.48.1. O destino é local?',
      'Não, a LAN vai de 172.20.32.0 a 172.20.47.255',
      'Sim, ambos começam com 172.20',
      'Sim, o bloco termina em 172.20.63.255',
      'A máscara /20 tem blocos de 16 no terceiro octeto. 47 está no bloco 32–47 e 48 abre outro bloco.',
    ],
    [
      'Qual é a rede de 10.8.95.12/19?',
      '10.8.64.0/19',
      '10.8.95.0/19',
      '10.8.96.0/19',
      'A máscara /19 tem blocos de 32 no terceiro octeto. 95 pertence ao intervalo 64–95.',
    ],
  ],
  [
    '1.4',
    3,
    [
      'Um cliente tem endereço IPv6 global e atinge vizinhos locais. ip -6 route não mostra default. Que mensagem é mais relevante?',
      'Router Advertisement com tempo de vida do roteador',
      'ARP Reply do roteador',
      'DHCPv6 Reply com gateway default',
      'O anúncio do roteador informa ao cliente se pode usá-lo como roteador padrão.',
    ],
    [
      'O cliente recebe prefixo /64 em RA com flag A ativa, mas router lifetime zero. Qual resultado é possível?',
      'Pode formar endereço via SLAAC sem instalar aquele roteador como default',
      'Não pode formar endereço SLAAC',
      'Instala default obrigatoriamente pelo prefixo',
      'A flag de configuração autônoma e a validade do roteador padrão são informações distintas.',
    ],
  ],
  [
    '1.5',
    9,
    [
      'Dois canais apresentam sinal −60 dBm. O ruído é −92 dBm no primeiro e −70 dBm no segundo. Qual diferença importa?',
      'O primeiro tem SNR 32 dB, contra 10 dB',
      'Os canais têm SNR igual',
      'O segundo tem SNR 130 dB',
      'A diferença entre potência do sinal e do ruído, ambas em dBm, resulta em dB.',
    ],
    [
      'Qual par de medições tem maior SNR?',
      'Sinal −67 dBm e ruído −96 dBm',
      'Sinal −55 dBm e ruído −71 dBm',
      'Sinal −45 dBm e ruído −59 dBm',
      'Os SNRs são 29, 16 e 14 dB, respectivamente.',
    ],
  ],
  [
    '1.7',
    2,
    [
      'O PC sem IP transmite Discover. O gateway tem helper e o servidor recebe o pacote, mas não seleciona o pool dessa VLAN. Que campo conferir?',
      'giaddr inserido pelo relay',
      'MAC do servidor DNS',
      'TTL do primeiro ping do PC',
      'O servidor pode usar o endereço do relay em giaddr para identificar a sub-rede de origem.',
    ],
    [
      'Após mudar o endereço da SVI de .1 na LAN 192.168.20.0/24 para 192.168.22.1/24, DHCP falha. O helper aponta corretamente. O que conferir?',
      'Se existe pool para o prefixo que corresponde ao giaddr novo',
      'Se o helper deve apontar ao próprio IP da SVI',
      'Se os switches precisam de IP público',
      'A sub-rede sinalizada pelo relay mudou; a seleção do pool precisa acompanhar.',
    ],
  ],
  [
    '2.1.b',
    4,
    [
      'A VLAN 40 está ativa nos dois switches. No trunk A→B, VLAN 40 não consta na lista permitida de A. Qual alteração corrige o trânsito?',
      'Adicionar a VLAN 40 à lista sem retirar as existentes',
      'Mudar a VLAN nativa para 40',
      'Habilitar portfast no trunk',
      'A lista de VLANs do enlace precisa incluir o tráfego marcado da VLAN 40.',
    ],
    [
      'VLAN 70 funciona localmente em ambos os lados e consta nas listas permitidas. Em um deles, não aparece em forwarding para o trunk. Qual saída consultar?',
      'show spanning-tree vlan 70',
      'show ip dhcp binding',
      'show ip nat translations',
      'A VLAN permitida ainda pode ter estado de encaminhamento diferente na instância STP.',
    ],
  ],
  [
    '2.1.d',
    4,
    [
      'Vlan30 está up/up, tem IP e hosts chegam ao gateway. Um multilayer switch não encaminha para outra SVI, também up/up. Qual configuração global conferir?',
      'ip routing',
      'ip helper-address na porta access',
      'switchport trunk native vlan na SVI',
      'SVIs terminam as VLANs na camada 3. O encaminhamento entre elas depende do roteamento habilitado.',
    ],
    [
      'Vlan40 tem IP e não está em shutdown, mas está down/down. A VLAN está criada e nenhuma porta ativa a transporta. O que testar?',
      'Ativar uma porta válida da VLAN e verificar o estado operacional da SVI',
      'Instalar default estática primeiro',
      'Trocar a máscara por /32',
      'Nas plataformas com autostate, existência administrativa e atividade L2 são requisitos diferentes.',
    ],
  ],
  [
    '2.1.c',
    5,
    [
      'Duas portas compatíveis estão configuradas como LACP passive em ambas as pontas. Por que não agregam?',
      'Nenhum lado inicia a negociação',
      'O LACP exige modo on em um lado',
      'O STP precisa estar desligado',
      'Um lado active pode iniciar a negociação com o outro em passive.',
    ],
    [
      'Depois de configurar LACP active/passive, um membro entrou e outro está suspenso. Qual comparação é prioritária?',
      'Atributos do membro suspenso e do port-channel, incluindo tipo de porta e VLANs',
      'Gateway default dos clientes',
      'Prioridade de roteador OSPF nas portas',
      'Membros precisam ter parâmetros compatíveis com a agregação.',
    ],
  ],
  [
    '2.3',
    4,
    [
      'O desenho mostra SW1 Gi1/0/23 ligado a SW2 Gi1/0/24. LLDP detalhado informa SW3 Gi1/0/3 no primeiro enlace. Qual ação sustenta a atualização?',
      'Conferir vizinhança e portas nas duas pontas',
      'Registrar SW2 porque o desenho já foi aprovado',
      'Inferir ligação pelo IP de gestão de SW2',
      'Correlacione o vizinho observado e seus identificadores físicos antes de revisar o documento.',
    ],
    [
      'A coluna Device ID do CDP mostra SW2, mas há dois trunks entre os switches. O que identifica o par correto?',
      'Interface local e Port ID remoto na linha correspondente',
      'Apenas Device ID',
      'Endereço IP do gateway do PC',
      'As interfaces distinguem enlaces paralelos para o mesmo vizinho.',
    ],
  ],
  [
    '2.5',
    5,
    [
      'A porta configurada com PortFast e BPDU Guard recebe uma BPDU inesperada. Qual resultado esperar em IOS típico?',
      'A porta é desabilitada por erro',
      'A porta elege root imediatamente',
      'O guard mantém a porta em forwarding',
      'BPDU Guard protege a borda desabilitando a porta que recebe BPDU.',
    ],
    [
      'Em um enlace para um switch a jusante, você quer impedir que uma BPDU superior mude a raiz por essa porta. Qual proteção usar?',
      'Root Guard',
      'PortFast',
      'Loop Guard para ausência de BPDU',
      'Root Guard reage a BPDU superior e impede que o switch a jusante se torne a raiz por aquela porta.',
    ],
  ],
  [
    '3.1',
    3,
    [
      'Destino 198.51.100.77. A tabela contém O 198.51.100.64/26 e S 198.51.100.64/27. Qual rota instalada é usada?',
      'A /27',
      'A /26 por ser OSPF',
      'A default se tiver métrica menor',
      '77 casa com ambas. O encaminhamento escolhe o prefixo mais específico dentre rotas instaladas.',
    ],
    [
      'Destino 10.6.4.18. Há 10.6.0.0/16, 10.6.4.0/24 e 10.6.4.32/27. Qual rota casa melhor?',
      '10.6.4.0/24',
      '10.6.4.32/27',
      '10.6.0.0/16',
      'O /27 começa no .32 e não contém .18. O /24 é o mais específico entre os que casam.',
    ],
  ],
  [
    '3.2',
    3,
    [
      'Um roteador IOS usa link-local fe80::2 como próximo salto de uma estática IPv6 sem indicar interface. Qual informação falta?',
      'A interface de saída',
      'O MAC remoto em formato EUI-64',
      'A VLAN nativa do cliente remoto',
      'A mesma link-local pode existir em enlaces distintos. A interface resolve a ambiguidade de escopo.',
    ],
    [
      'Após retirar a rota IPv6 principal, a flutuante de distância 200 não aparece. Que condição precisa ser verificada?',
      'Se o próximo salto da reserva é resolvível pela interface correta',
      'Se OSPF é mais específico que qualquer estática',
      'Se a rota flutuante tem distância 1',
      'Distância maior permite a preferência da principal. A reserva ainda precisa de resolução válida.',
    ],
  ],
  [
    '3.3',
    6,
    [
      'Em um segmento broadcast OSPF, R3 entra depois da eleição com prioridade superior à do DR ativo. O que ocorre?',
      'O DR atual permanece enquanto a eleição não for refeita',
      'R3 assume imediatamente o DR',
      'R3 nunca pode ser eleito DR',
      'A eleição não é preemptiva. O roteador novo não derruba o DR em operação.',
    ],
    [
      'Em OSPF de rede broadcast, dois DROTHER ficam 2-Way entre si e Full com DR/BDR. Qual interpretação?',
      'É compatível com a eleição e a formação normal de adjacências',
      'É prova de incompatibilidade de área',
      'É prova de falha no Router ID',
      'DROTHER normalmente não forma adjacência completa com outro DROTHER na rede broadcast.',
    ],
  ],
  [
    '3.4',
    6,
    [
      'Após a falha do roteador Active do HSRP, qual endereço os clientes devem continuar usando como gateway?',
      'O IP virtual do grupo',
      'O IP físico do roteador que falhou',
      'O IP de gestão do switch de acesso',
      'O grupo mantém um endereço virtual como gateway estável enquanto o Standby assume a função.',
    ],
    [
      'No VRRP, o Backup assume depois que o Master fica indisponível. O que deve ser preservado no cliente?',
      'A configuração do gateway com o IP virtual',
      'Um gateway apontando ao IP físico anterior',
      'Uma rota estática pelo cabo de gerenciamento',
      'O novo Master assume a identidade virtual do grupo para o tráfego dos hosts.',
    ],
  ],
  [
    '4.1',
    8,
    [
      'O servidor RADIUS respondeu explicitamente Access-Reject num login VTY configurado com group radius local. O que normalmente ocorre?',
      'O login é rejeitado sem tentar local',
      'O roteador tenta a base local como segunda chance',
      'A rejeição ativa modo privilegiado',
      'A resposta de rejeição é diferente de indisponibilidade. O método seguinte é usado na condição de erro pertinente.',
    ],
    [
      'O servidor remoto não responde e há fallback local aprovado. Qual evidência separa o caso de Access-Reject?',
      'As requisições expiram sem resposta do servidor',
      'O servidor responde com credencial negada',
      'O usuário recebe privilégio baixo',
      'Timeout é falha de comunicação. Rejeição é uma decisão explícita do servidor.',
    ],
  ],
  [
    '4.3',
    7,
    [
      'Três clientes com IP privado compartilham o mesmo IP público por overload. Como o roteador distingue sessões TCP simultâneas?',
      'Pelas traduções que incluem portas',
      'Pelo nome DNS do cliente',
      'Pela prioridade STP da porta',
      'PAT distingue fluxos com informações de camada de transporte na tabela de traduções.',
    ],
    [
      'O comando show ip nat translations mostra o IP global e portas diferentes para duas conexões. Qual conclusão é segura?',
      'O roteador criou traduções distintas para os fluxos',
      'Os dois servidores HTTP retornaram sucesso',
      'O DNS recebeu resposta para ambos',
      'A tabela evidencia tradução. O sucesso do serviço pede teste de aplicação.',
    ],
  ],
  [
    '4.4',
    7,
    [
      'O domínio resolve para o site, mas um servidor de correio não sabe a qual host entregar mensagens para o domínio. Qual registro consultar?',
      'MX do domínio',
      'AAAA do site',
      'PTR do cliente local',
      'MX indica os servidores que recebem correio para o domínio.',
    ],
    [
      'A entrega chega ao destino, mas o filtro remoto avalia o nome reverso do IP emissor. Qual registro investigar?',
      'PTR do endereço emissor',
      'CNAME do site',
      'NS usado apenas pelo cliente',
      'A consulta reversa de um IP retorna um nome via PTR.',
    ],
  ],
  [
    '4.6',
    8,
    [
      'Uma ACL IPv4 deve permitir apenas TCP/443 para 203.0.113.9 e negar os demais fluxos desse endereço. Que tipo permite essa distinção?',
      'ACL estendida com IP de destino, protocolo e porta',
      'ACL padrão com apenas IP de origem',
      'ACL baseada exclusivamente em nomes DNS',
      'A ACL estendida pode distinguir destino, protocolo e porta; a ACL padrão IPv4 filtra principalmente a origem.',
    ],
    [
      'Uma ACL tem uma linha deny ip any any antes do permit para HTTPS. Por que os contadores do permit não aumentam?',
      'O primeiro match encerra a avaliação',
      'A linha permit sempre tem prioridade menor por ser HTTPS',
      'O roteador só avalia o último ACE',
      'O pacote já foi descartado no deny anterior. A ordem das entradas importa.',
    ],
  ],
  [
    '5.2',
    11,
    [
      'Você quer que um assistente classifique sintomas de rede usando logs sanitizados. Qual instrução melhora a resposta?',
      'Separar evidências, hipóteses e testes de leitura; declarar dados ausentes',
      'Inventar valores para campos faltantes',
      'Aplicar a primeira mudança sugerida sem revisão',
      'Um formato explícito e limites sobre os dados reduzem suposições e ajudam a revisar a recomendação.',
    ],
    [
      'O assistente sugere trocar a rota default, mas apenas um prefixo falha. O que pedir antes da mudança?',
      'Comparar rotas, origem/destino e evidência de retorno para o prefixo afetado',
      'Gerar uma configuração completa para substituir todas as rotas',
      'Remover todas as ACLs para simplificar',
      'A hipótese deve explicar o recorte observado. Verificações específicas reduzem mudanças desnecessárias.',
    ],
  ],
  [
    '5.6',
    10,
    [
      'Compare %LINK-3-UPDOWN com %SYS-5-CONFIG_I. Qual leitura do cabeçalho é correta?',
      'LINK e SYS são facilities; o nível 3 é mais grave que 5',
      '3 e 5 são números de interface',
      'SYS é mais grave porque 5 é maior que 3',
      'O cabeçalho Cisco inclui facility, severidade e mnemonic. Números menores indicam severidade maior.',
    ],
    [
      'Em %LINEPROTO-5-UPDOWN, o que representa UPDOWN?',
      'Mnemonic do evento',
      'Nome da interface afetada',
      'Severidade numérica',
      'O mnemonic identifica o tipo de mensagem. Facility é LINEPROTO e severidade é 5.',
    ],
  ],
];

function question(row: Item) {
  const [prompt, correct, second, third, explanation] = row;
  return {
    prompt,
    explanation,
    correct: 'a',
    selectionCount: 1,
    options: [
      { id: 'a', text: correct },
      { id: 'b', text: second },
      { id: 'c', text: third },
    ],
  };
}

export const ccnaExamBank = pairs.map(([objective, week, exam, review], index) => ({
  id: `v2-${index + 1}`,
  objective,
  week,
  exam: question(exam),
  review: question(review),
}));

const expansion: Pair[] = [
  [
    '2.1.c',
    5,
    [
      'show etherchannel summary mostra Po1(SU), Gi1/0/1(P) e Gi1/0/2(s). O ping funciona. Qual conclusão é sustentada?',
      'O canal L2 está em uso, mas só um membro agrega',
      'Os dois membros agregam porque o ping passa',
      'O port-channel está roteado e sem uso',
      'S indica camada 2, U em uso, P agregado e s suspenso. Um membro operacional pode manter o tráfego.',
    ],
    [
      'Po4(RU) tem dois membros P, mas a ponta remota do enlace /30 é inacessível. Onde conferir o endereço local?',
      'Na interface lógica Port-channel4',
      'Nas duas portas físicas, com o mesmo endereço',
      'Na VLAN nativa do trunk de acesso',
      'Em um EtherChannel L3 o endereço pertence ao bundle, e não às portas físicas.',
    ],
  ],
  [
    '2.1.c',
    5,
    [
      'Num EtherChannel roteado, ambos os membros aparecem como P. Após atribuir IP apenas a uma porta física, o teste ao vizinho falha. Qual é o destino correto do endereço?',
      'Interface lógica Port-channel',
      'Segundo membro físico com esse mesmo endereço',
      'Interface VLAN nativa',
      'O endereço L3 deve ficar no Port-channel; os membros servem ao enlace agregado.',
    ],
    [
      'Você converte um bundle de trunk em enlace roteado. Qual estado é coerente?',
      'Port-channel roteado com IP e membros L3 compatíveis, sem IP individual',
      'Port-channel L2 com membros L3 em sub-redes diferentes',
      'Dois trunks com endereços IP e Po sem configuração',
      'O port-channel e suas portas precisam operar de forma coerente em L3.',
    ],
  ],
  [
    '3.4',
    6,
    [
      'HSRP mostra R2 Active com prioridade 100, R1 Standby com 120. R1 acaba de voltar e está sem preempt. O gateway funciona. O que ocorreu?',
      'R2 continua Active; a prioridade maior de R1 não força a troca sem preempção',
      'R1 já assumiu porque 120 sempre vence imediatamente',
      'Os hosts precisam trocar o IP virtual pelo IP físico de R2',
      'No retorno, o preempt permite que o roteador de maior prioridade tome o papel Active. O IP virtual continua sendo o gateway.',
    ],
    [
      'R1 tem prioridade HSRP 130, R2 é Active com 110 e R1 deve reassumir ao se recuperar. Qual intervenção trata essa política?',
      'Habilitar preempt no R1 com o atraso adequado à convergência',
      'Aumentar só a prioridade de R1 para 140 sem preempt',
      'Reconfigurar clientes para usar o IP físico de R1',
      'O requisito é reassumir de modo planejado. A preempção atua sobre o papel; o gateway virtual permanece.',
    ],
  ],
  [
    '3.4',
    6,
    [
      'Dois roteadores VRRP no mesmo segmento mostram Master para o mesmo VIP. R1 está no VRID 10, R2 no VRID 20. Qual hipótese explica as duas eleições?',
      'Cada VRID forma seu próprio grupo',
      'A prioridade padrão torna todos os membros Master',
      'O VIP muda automaticamente o VRID de R2',
      'O VRID identifica o grupo. Anunciar o mesmo VIP em grupos distintos não forma uma eleição única.',
    ],
    [
      'O Backup VRRP assume após perda do Master. Qual teste confirma o resultado para o cliente?',
      'Usar o mesmo gateway virtual e testar tráfego fora da sub-rede',
      'Trocar para IP físico do novo Master e testar só o gateway',
      'Consultar o IP de gestão do Master antigo',
      'A finalidade do protocolo é manter o gateway virtual e restaurar o encaminhamento.',
    ],
  ],
  [
    '4.3',
    7,
    [
      'R1 alcança a WAN, mas não há traduções para tráfego da LAN elegível. Gi0/0 e Gi0/1 aparecem como ip nat inside. O que corrigir?',
      'Classificar Gi0/1 voltada à WAN como outside',
      'Marcar a LAN também como outside',
      'Substituir overload por rota default nos clientes',
      'No modelo NAT inside source, os papéis das interfaces identificam a travessia entre os domínios.',
    ],
    [
      'LAN sai por Gi0/1; os papéis NAT e a rota estão corretos. A regra seleciona 192.168.8.0/24 e os PCs estão em 192.168.9.0/24. Qual ajuste é específico?',
      'Selecionar 192.168.9.0/24 na regra de tradução',
      'Adicionar deny ip any any para forçar NAT',
      'Alterar a interface WAN para inside',
      'A seleção de origens precisa incluir os clientes que devem receber tradução.',
    ],
  ],
  [
    '4.3',
    7,
    [
      'O pool NAT tem um endereço global e a regra não usa overload. .10 já possui tradução e .11 não consegue iniciar sessão. Qual ajuste permite compartilhar o IP?',
      'Habilitar overload',
      'Trocar o endereço do servidor DNS',
      'Aplicar a mesma tradução estática de endereço aos dois clientes',
      'PAT usa informações de transporte para distinguir fluxos que compartilham o endereço global.',
    ],
    [
      'Dois clientes usam a mesma porta TCP local para o mesmo destino. A tabela mostra o mesmo IP global, com portas globais diferentes. Que comportamento isso confirma?',
      'PAT diferencia os fluxos por porta na tradução',
      'NAT estático um a um com dois IPs globais',
      'Os dois HTTPs responderam com status 200',
      'A tabela mostra distinção na tradução. O status HTTP só pode ser confirmado com teste de aplicação.',
    ],
  ],
  [
    '4.6',
    8,
    [
      'Uma ACL deve permitir a origem 192.168.50.64/27. Qual par endereço/wildcard seleciona exatamente o bloco?',
      '192.168.50.64 0.0.0.31',
      '192.168.50.64 0.0.0.63',
      '192.168.50.64 255.255.255.224',
      'A wildcard é a inversa da máscara. Cinco bits de host produzem 31 no último octeto.',
    ],
    [
      'A regra usa 10.0.0.96 0.0.0.31. Entre .95, .97 e .128, qual origem é selecionada?',
      '.97',
      '.95',
      '.128',
      'O bloco começa em 96 e termina em 127.',
    ],
  ],
  [
    '4.6',
    8,
    [
      'Uma ACL estendida contém origem da LAN e destino do servidor. Foi aplicada out na interface voltada aos clientes. Qual ajuste avalia a solicitação quando chega ao roteador?',
      'Aplicar in na interface da LAN',
      'Manter out porque o usuário diz que a sessão é de saída',
      'Inverter origem e destino sem mudar a direção',
      'In/out é relativo à interface do roteador. A solicitação entra pela interface da LAN.',
    ],
    [
      'Uma ACL na entrada da LAN deve liberar HTTPS de uma origem autorizada, mas só há contadores no deny geral anterior. Qual alteração e teste fazem sentido?',
      'Mover o permit antes do deny e testar tráfego autorizado e não autorizado',
      'Remover o deny e liberar todos os serviços',
      'Trocar o sentido para out na mesma interface sem alterar a lista',
      'Primeira correspondência decide a ação. Testes positivos e negativos verificam o efeito da ordem.',
    ],
  ],
];

export const ccnaExpansionBank = expansion.map(([objective, week, exam, review], index) => ({
  id: `v2-servicos-${index + 1}`,
  objective,
  week,
  exam: question(exam),
  review: question(review),
}));

export const ccnaQuestionPool = [...ccnaExamBank, ...ccnaExpansionBank, ...ccnaChallengeBank];
export const ccnaDomainCounts = [5, 5, 4, 4, 2];

export function selectCcnaExam(previous: readonly string[] = [], random = Math.random) {
  const seen = new Set(previous);
  return ccnaDomainCounts.flatMap((count, index) => {
    const choices = ccnaQuestionPool
      .filter((item) => item.objective.startsWith(index + 1 + '.'))
      .map((item) => ({ item, rank: Number(seen.has(item.id)) + random() }))
      .sort((a, b) => a.rank - b.rank)
      .map(({ item }) => item);
    const multi = choices.find((item) => item.exam.selectionCount > 1)!;
    return [multi, ...choices.filter((item) => item !== multi).slice(0, count - 1)];
  });
}
