type Case = [string, string, string, string, string];
const cases: [string, number, Case, Case][] = [
  [
    'enlace',
    1,
    [
      'O roteador exibe Gi0/0 administratively down/down. O cabo já está conectado. Qual configuração deve ser investigada primeiro?',
      'O shutdown administrativo de Gi0/0',
      'A rota padrão do PC',
      'O cache DNS do roteador',
      'O status administrativo vem da configuração da interface. Habilite e confira o estado operacional depois.',
    ],
    [
      'Gi0/1 já está habilitada, mas permanece down/down. Qual evidência procurar?',
      'Cabo, porta e estado na outra ponta',
      'Servidor DNS configurado',
      'Broadcast da rede',
      'A interface habilitada ainda depende do enlace físico e da outra ponta.',
    ],
  ],
  [
    'switch',
    1,
    [
      'Um quadro entra em Fa0/7 com MAC de origem A e MAC de destino B, ainda desconhecido. O que o switch aprende?',
      'A está na Fa0/7',
      'B está na Fa0/7',
      'A e B estão na Fa0/7',
      'A tabela é alimentada pelo endereço de origem. O destino controla a decisão de encaminhamento.',
    ],
    [
      'B responde e o quadro entra por Fa0/9. Qual registro pode ser criado?',
      'O MAC B na Fa0/9',
      'O MAC A na Fa0/9',
      'O IP de B na Fa0/9',
      'A resposta chega com B como origem Ethernet.',
    ],
  ],
  [
    'arp',
    1,
    [
      'PC 192.0.2.70/26 quer alcançar 192.0.2.100 e tem cache vazio. Qual endereço ele consulta por ARP?',
      '192.0.2.100',
      'O endereço do gateway',
      'O broadcast IPv4 da sub-rede',
      'Ambos pertencem ao bloco .64–.127; o destino é local.',
    ],
    [
      'PC 198.51.100.35/27 quer alcançar 198.51.100.90. Gateway .33. Qual IP aparece como alvo no ARP?',
      '198.51.100.33',
      '198.51.100.90',
      '198.51.100.63',
      'O destino está fora do bloco .32–.63; resolva o MAC do próximo salto.',
    ],
  ],
  [
    'quadro',
    1,
    [
      'R1 encaminha um pacote de uma Ethernet para outra, sem NAT. Qual endereço aparece como origem no novo quadro?',
      'MAC da interface de saída de R1',
      'MAC original do PC',
      'IP da interface de saída de R1',
      'A origem do quadro é a interface transmissora daquele enlace.',
    ],
    [
      'R1 emite um quadro para a estação no último enlace. Qual endereço vai no campo destino Ethernet?',
      'MAC da estação de destino',
      'MAC do PC que originou o pacote',
      'MAC da interface de entrada de R1',
      'Depois de resolver o vizinho, o MAC de destino indica quem recebe naquele enlace.',
    ],
  ],
  [
    'ttl',
    1,
    [
      'Um pacote sai com TTL 8 e atravessa um switch, um roteador e outro switch. Com qual TTL chega ao destino?',
      '7',
      '5',
      '8',
      'Só o roteador encaminha na camada 3 e decrementa o TTL nesse percurso.',
    ],
    [
      'Um pacote cruza dois roteadores entre a origem e o destino. Sai com TTL 12. Qual valor se espera na chegada?',
      '10',
      '11',
      '12',
      'Cada salto roteado reduz o TTL em uma unidade.',
    ],
  ],
  [
    'prefixo',
    2,
    [
      '203.0.113.143/28 é qual posição no bloco?',
      'Broadcast do bloco que começa em .128',
      'Primeiro host do bloco .144/28',
      'Último host do bloco .128/28',
      'O bloco .128–.143 termina em broadcast ; o último host é .142.',
    ],
    [
      '198.51.100.207/28 é qual posição no bloco?',
      'Broadcast do bloco .192/28',
      'Endereço de rede de .208/28',
      'Host utilizável em .192/28',
      'O bloco .192–.207 tem broadcast .207.',
    ],
  ],
  [
    'tamanho',
    2,
    [
      'Um segmento exige 14 endereços utilizáveis já contando o gateway. Qual o menor bloco convencional que atende?',
      '/28',
      '/29',
      '/30',
      'Quatro bits de host fornecem 16 valores, com 14 utilizáveis.',
    ],
    [
      'Treze PCs, um servidor e um gateway precisam de endereços na mesma LAN. Qual o menor bloco que atende?',
      '/27',
      '/28',
      '/29',
      'São 15 endereços úteis. /28 fornece 14 e /27 fornece 30.',
    ],
  ],
  [
    'vlsm',
    2,
    [
      'Em 192.0.2.128/26, reserve sequencialmente um /27 e um /28 nessa ordem. Onde começa o /28?',
      '192.0.2.160',
      '192.0.2.144',
      '192.0.2.159',
      'O /27 usa .128 até .159. O próximo bloco alinhado começa em .160.',
    ],
    [
      'Em 198.51.100.64/26, aloque /27 e depois /28. Qual /28 sobra?',
      '198.51.100.112/28',
      '198.51.100.96/28',
      '198.51.100.128/28',
      'As primeiras redes ocupam .64–.95 e .96–.111; resta .112–.127.',
    ],
  ],
  [
    'mascara',
    2,
    [
      'PC .46 deveria usar 192.0.2.32/28, mas usa /24. Para tentar alcançar 192.0.2.67, o que fará primeiro com cache vazio?',
      'ARP pelo próprio .67',
      'ARP pelo gateway configurado',
      'Envio direto de ICMP para o broadcast',
      'A máscara /24 faz .67 parecer local. A máscara correta separaria as duas redes.',
    ],
    [
      'PC 203.0.113.14 deveria usar /28, mas usa /29. Gateway .9. O destino .6 será tratado como quê?',
      'Remoto, com encaminhamento ao gateway .9',
      'Local, com ARP diretamente por .6',
      'Broadcast da LAN atual',
      'Com /29 o bloco do PC é .8–.15; .6 fica fora dele.',
    ],
  ],
  [
    'verificacao',
    2,
    [
      'A Running Config confirma IP e máscara de R1. O que comprova que os PCs alcançam um ao outro na bancada?',
      'Executar ping entre os PCs, nos dois sentidos',
      'Inserir description nas interfaces do roteador',
      'Ver o nome R1 no arquivo exportado',
      'O tráfego observado verifica a comunicação. Uma exportação descreve configuração.',
    ],
    [
      'Dois PCs respondem ao gateway local, mas o ping entre eles falha. Qual checagem avança a investigação?',
      'Conferir os gateways configurados nos dois PCs e as rotas conectadas de R1',
      'Trocar o servidor DNS nos PCs',
      'Alterar a descrição do roteador',
      'Alcançar vizinhos locais não demonstra ida e volta entre redes.',
    ],
  ],
];

function question([prompt, correct, second, third, explanation]: Case) {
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

export const ccnaFoundationBank = cases.map(([topic, week, exam, review]) => ({
  id: `inicio-${topic}`,
  objective: topic,
  week,
  exam: question(exam),
  review: question(review),
}));
