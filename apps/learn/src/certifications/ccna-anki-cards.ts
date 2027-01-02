type Card = [front: string, back: string];

const cards: Readonly<Partial<Record<number, readonly Card[]>>> = {
  1: [
    [
      'Como um switch Ethernet aprende em qual porta está um host?',
      'Ele registra o MAC de origem do quadro na porta de entrada e na VLAN em que recebeu o quadro.',
    ],
    [
      'O que um switch faz com um quadro unicast cujo MAC de destino ainda não conhece?',
      'Replica o quadro pelas outras portas elegíveis da mesma VLAN.',
    ],
    [
      'Em uma LAN IPv4, o que o ARP resolve?',
      'Descobre qual endereço MAC corresponde ao IPv4 de um vizinho local, como o host de destino ou o próximo salto.',
    ],
    [
      'Um PC envia a outra sub-rede sem NAT. Quais são os destinos do primeiro quadro e do pacote?',
      'O quadro usa o MAC do gateway. O pacote usa o IP do host remoto.',
    ],
    [
      'Quando um pacote IPv4 atravessa um roteador sem NAT, o que acontece com o TTL e o quadro?',
      'O TTL diminui uma unidade. O roteador encapsula de novo o pacote para o enlace de saída.',
    ],
    [
      'O que indica administratively down em show ip interface brief?',
      'A interface está desabilitada pela configuração. Habilite e verifique também o estado físico e do protocolo.',
    ],
    [
      'Dois PCs na mesma VLAN e sub-rede se comunicam com o gateway desligado. Por quê?',
      'Os PCs usam ARP e trocam quadros diretamente pelo switch. O gateway é necessário para alcançar redes remotas.',
    ],
    [
      'Qual é a diferença entre a tabela MAC e o cache ARP?',
      'A tabela MAC associa MAC e VLAN à porta do switch. O cache ARP associa IPv4 ao MAC de um vizinho.',
    ],
  ],
  2: [
    [
      'Quantos endereços cabem em um /28 e quantos são utilizáveis em uma LAN convencional?',
      'São 16 endereços no bloco e 14 utilizáveis. A rede e o broadcast ocupam os dois extremos.',
    ],
    [
      'Qual máscara decimal corresponde a /27 e quantos hosts cabem?',
      '255.255.255.224. São 32 endereços, com 30 utilizáveis em uma LAN convencional.',
    ],
    ['Qual é o broadcast de 192.0.2.208/28?', '192.0.2.223. Some 15 ao endereço da rede.'],
    [
      'Como reservar sequencialmente um /27 e um /28 em 198.51.100.192/26?',
      'Reserve .192–.223 para o /27. O /28 começa em .224 e acaba em .239. O bloco .240–.255 sobra.',
    ],
    [
      'Uma LAN deve ter 14 PCs e um gateway. /28 cabe?',
      'Não. São 15 endereços úteis. Use pelo menos /27.',
    ],
    [
      'Como uma máscara /24 indevida pode afetar um host que deveria usar /28?',
      'O host pode considerar um destino remoto como local e tentar ARP pelo endereço remoto em vez de usar o gateway.',
    ],
    [
      'Quais são as quatro mensagens mais comuns da aquisição inicial de IPv4 por DHCP?',
      'Discover, Offer, Request e Acknowledge (DORA).',
    ],
    [
      'Em uma bancada com duas LANs, a Running Config correta do roteador prova que os PCs se alcançam?',
      'Ela confirma a configuração. Para confirmar conectividade, teste ping entre os PCs nos dois sentidos.',
    ],
  ],
};

export const ccnaAnkiCardCount = (week: number) => cards[week]?.length ?? 0;

export function ccnaAnkiText(week: number) {
  return (
    [
      '#separator:Tab',
      '#html:false',
      '#columns:Frente\tVerso',
      `#tags:InfraSec::CCNA::Semana${week}`,
      ...(cards[week] ?? []).map(([front, back]) => `${front}\t${back}`),
    ].join('\n') + '\n'
  );
}
