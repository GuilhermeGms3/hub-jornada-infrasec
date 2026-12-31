import { lesson } from './authoring';

const source =
  'https://learningcontent.cisco.com/documents/marketing/exam-topics/200-301_CCNA_v2.0_Exam_Topics_PDF.pdf';

export const ccnaFoundationLessons = [
  lesson(
    'ccna-first-lan',
    'Sua primeira LAN: cabos, interfaces e endereços',
    [
      'Uma LAN é um conjunto de nós conectados localmente. No laboratório, dois PCs ligados ao mesmo switch e à mesma VLAN formam um domínio de broadcast. Cada placa possui um endereço MAC. O endereço IPv4 e a máscara, configurados no sistema, permitem que cada PC decida se deve falar diretamente com outro host ou passar pelo gateway.',
      'O switch conecta portas no mesmo domínio de camada 2. O roteador conecta redes IP diferentes e funciona como gateway dos hosts. Uma LAN pode trocar dados localmente com o gateway fora do ar. Já dois PCs com a mesma faixa de endereços IP, mas em VLANs separadas, não conseguem resolver o endereço MAC um do outro por ARP.',
      'Em um roteador Cisco, o modo de configuração da interface controla endereço e estado administrativo. Use show ip interface brief para ver IP, Status e Protocol. Administratively down indica uma interface desabilitada. Depois de habilitar, confira o cabo e a outra ponta se ainda estiver down. Up/up permite avançar para testes de IP.',
      'Teste primeiro a comunicação entre os PCs, depois o gateway. Se ambos falharem em alcançar o gateway, confira a porta do roteador e a rede configurada. Se só um falhar, compare máscara, IP, interface e cabo desse PC com os do outro. Troque uma coisa por vez e repita o mesmo teste.',
    ],
    'PC-A 192.0.2.10/24 · PC-B 192.0.2.11/24 · R1 192.0.2.1/24\nMesmo switch, mesma VLAN\nA → B responde · A → R1 falha\nGi0/0: administratively down',
    [
      'A e B estão na mesma rede e trocam quadros pelo switch.',
      'O teste com R1 falha em um destino diferente. A interface de R1 está desabilitada.',
      'Habilite Gi0/0 e reteste A → R1 sem mexer nos IPs dos PCs.',
    ],
    'O resultado entre A e B confirma comunicação local. A saída de R1 indica onde agir para recuperar seu acesso ao gateway.',
    'Abra Primeira LAN no Packet Tracer na Semana 1. Teste com Gi0/0 desabilitada e depois habilitada. Compare os dois pings.',
    'Desenhe duas setas, PC-A → PC-B e PC-A → R1. Marque em qual delas o destino é o roteador.',
    'Dois PCs na mesma VLAN e sub-rede conseguem pingar um ao outro, mas o gateway está desligado. Qual teste depende do gateway?',
    [
      [
        'Um ping ao outro PC da LAN',
        'Para destinos locais o host usa ARP diretamente pelo destinatário.',
      ],
      ['Um ping a um host de outra sub-rede', 'O host precisa encaminhar para um próximo salto.'],
      [
        'Um ARP para descobrir o MAC do outro PC da LAN',
        'O switch entrega o broadcast dentro da VLAN.',
      ],
    ],
    1,
    source,
  ),
  lesson(
    'ccna-ethernet-arp',
    'Ethernet, ARP e o caminho do quadro',
    [
      'Um quadro Ethernet carrega endereços MAC e circula no enlace local. Dentro dele pode estar um pacote IPv4, com endereços IP de origem e destino. O switch aprende o MAC de origem na porta de entrada. Se já conhece o MAC de destino naquela VLAN, envia apenas à porta associada. Um destino unicast desconhecido é inundado na VLAN, exceto pela porta de entrada.',
      'Quando precisa de um MAC para um IPv4 local, o host consulta o cache ARP. Sem entrada, envia uma requisição em broadcast. O proprietário daquele IP responde com seu MAC. Um broadcast ARP fica na VLAN. Para alcançar um IPv4 remoto, o host consulta ARP para o IP do gateway e coloca o MAC do gateway no quadro.',
      'O roteador recebe o quadro, examina o IP de destino e escolhe a saída. Em outro enlace Ethernet, gera um quadro com os MACs do novo enlace. Em um percurso sem NAT, os IPs de origem e destino seguem os mesmos. O TTL diminui em cada salto roteado, limitando o tempo de circulação de um pacote preso em loop.',
      'No Packet Tracer, use Simulation e filtre ARP e ICMP. Antes de disparar um ping, verifique se está observando uma topologia nova ou se o cache já contém a entrada. Compare PDU Details antes e depois do roteador. No switch, a tabela MAC informa porta e VLAN, enquanto o cache ARP relaciona IPv4 e MAC.',
    ],
    'A 192.0.2.10/24 → R1 192.0.2.1 | 198.51.100.1 → B 198.51.100.20/24\nGateway de A: 192.0.2.1',
    [
      'A compara o destino 198.51.100.20 com sua rede 192.0.2.0/24.',
      'A resolve o MAC de 192.0.2.1 e usa esse MAC como destino Ethernet.',
      'R1 encontra sua outra LAN como diretamente conectada e resolve o MAC de B no enlace de saída.',
    ],
    'O primeiro quadro vai para R1. O pacote dentro dele continua endereçado a B.',
    'Abra A vida de um pacote entre duas LANs. Compare MAC de destino, IPv4 de destino e TTL antes e depois de R1.',
    'Monte uma tabela com cada enlace em uma linha. Preencha IP de destino, próximo salto e MAC de destino separadamente.',
    'Após cruzar um roteador sem NAT, qual valor se mantém e qual é refeito no enlace seguinte?',
    [
      [
        'IP de destino se mantém; quadro Ethernet é refeito',
        'O datagrama segue até o destino, encapsulado no quadro do enlace seguinte.',
      ],
      [
        'MAC de destino se mantém; IP muda para o gateway',
        'O gateway é próximo salto; o IP de destino ainda é o host final.',
      ],
      ['Ambos se mantêm em todas as portas', 'O roteador troca o encapsulamento ao encaminhar.'],
    ],
    0,
    source,
  ),
  lesson(
    'ccna-vlsm-aplicado',
    'Do plano IPv4 à configuração: /27 e /28',
    [
      'O sufixo /28 indica 28 bits de rede e 4 de host. Um bloco tem 16 endereços e, em LAN IPv4 convencional, 14 utilizáveis. /27 tem 32 endereços e 30 utilizáveis. O endereço com todos os bits de host em zero identifica o bloco. O de todos os bits de host em um é o broadcast. Conte a interface do gateway entre os endereços utilizáveis.',
      'Para dividir uma faixa com VLSM, ordene as LANs pela quantidade de endereços exigida e escolha o menor prefixo que comporta cada uma. Aloque o maior bloco primeiro. No último octeto, /27 avança em múltiplos de 32 e /28 em múltiplos de 16. Confirme que cada nova rede é um começo válido e que seu broadcast fica dentro da faixa disponível.',
      'O host usa a máscara antes de escolher o próximo salto. Se recebeu /24 em uma LAN que deveria ser /28, pode enviar ARP por um destino que está em outra rede e nunca usar seu gateway. Se recebeu uma máscara menor em capacidade, como /29 em lugar de /28, pode tentar encaminhar ao gateway um destino que deveria alcançar diretamente.',
      'Na prática, escreva primeiro a tabela rede, máscara, primeiro host, último host e broadcast. Configure as interfaces do roteador com a máscara de cada rede. Depois configure os clientes e verifique show ip route em R1, o ping ao gateway e o teste entre as LANs nos dois sentidos.',
    ],
    'Faixa disponível: 203.0.113.64/26\nA: 28 endereços utilizáveis · B: 13 endereços utilizáveis',
    [
      'A recebe 203.0.113.64/27, hosts .65–.94, broadcast .95.',
      'B recebe 203.0.113.96/28, hosts .97–.110, broadcast .111.',
      '203.0.113.112/28 permanece livre; as duas redes têm começo alinhado e não se sobrepõem.',
    ],
    'Os gateways podem usar .65 e .97, com máscaras diferentes nas duas interfaces.',
    'Aloque /27 e /28 na bancada da Semana 2, importe a Running Config e confira o ping nos dois sentidos no simulador.',
    'Some o tamanho do maior bloco ao endereço de rede dele. Depois calcule o broadcast da segunda rede como próximo início menos um.',
    'Qual a faixa utilizável de 198.51.100.176/28?',
    [
      ['.176 a .191', 'Inclui o endereço de rede .176 e o broadcast .191.'],
      ['.177 a .190', 'O bloco vai de .176 a .191. Sobram os endereços entre os dois extremos.'],
      ['.177 a .192', 'O endereço .192 é o início do bloco seguinte.'],
    ],
    1,
    source,
  ),
];
