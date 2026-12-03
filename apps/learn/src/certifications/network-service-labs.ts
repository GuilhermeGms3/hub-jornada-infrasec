import { caseFor, healthy, pair, type NetworkLab } from './network-lab-authoring';

const channel = [
  pair('mode', 'LACP no SW1', 'active', 'passive'),
  pair(
    'member',
    'Perfil do segundo membro',
    'compatível com Po1',
    'trunk com VLAN nativa divergente',
  ),
  pair('l3', 'Endereço IPv4 do bundle L3', '192.0.2.1/30 em Po1', 'sem endereço em Po1'),
];

const gateway = [
  pair('preempt', 'Preempção HSRP de R1', 'habilitada', 'desabilitada'),
  pair('group', 'VRID no R2', '10', '20'),
];
const nat = [
  pair('direction', 'Gi0/1 voltada à WAN', 'ip nat outside', 'ip nat inside'),
  pair('overload', 'Tradução com um endereço público', 'overload', 'sem overload'),
  pair('scope', 'Origens elegíveis à tradução', '192.168.30.0/24', '192.168.31.0/24'),
];
const acl = [
  pair(
    'order',
    'Ordem da regra HTTPS',
    'permit HTTPS antes da negação geral',
    'negação geral antes de permit HTTPS',
  ),
  pair('wildcard', 'Wildcard da origem 192.168.40.32', '0.0.0.31', '0.0.0.63'),
  pair('direction', 'Direção da ACL na interface da LAN', 'in', 'out'),
];

export const networkServiceLabs: Record<number, NetworkLab | undefined> = {
  5: {
    title: 'Bancada de EtherChannel LACP',
    topology:
      'SW1 ↔ SW2 por Gi1/0/1 e Gi1/0/2 no Po1. O parceiro usa LACP passive. Os casos L2 transportam VLANs 10 e 20; no L3, a ponta SW2 usa 192.0.2.2/30 no port-channel.',
    controls: channel,
    probes: [
      {
        id: 'lacp',
        label: 'Conferir modo LACP nas duas pontas',
        run: (s) => `Po1 · SW1 ${s.mode} / SW2 passive`,
      },
      {
        id: 'summary',
        label: 'Inspecionar port-channel e membros',
        run: (s) =>
          s.mode === 'passive'
            ? 'Po1 fora de uso · nenhum membro agregado'
            : `Po1(${s.family === 'l3' ? 'RU' : 'SU'}) LACP Gi1/0/1(P) Gi1/0/2(${s.member === channel[1].values[0] ? 'P' : 's'})`,
      },
      {
        id: 'config',
        label: 'Comparar perfil dos membros',
        run: (s) => `Gi1/0/1 compatível · Gi1/0/2 ${s.member}`,
      },
      {
        id: 'address',
        label: 'Consultar endereço do Po1',
        run: (s) =>
          s.family === 'l3' ? `Port-channel1 (L3) · ${s.l3}` : 'Po1 é um trunk L2 neste caso',
      },
      {
        id: 'ping',
        label: 'Testar tráfego no bundle',
        run: (s) =>
          s.mode === 'active' && (s.family !== 'l3' || s.l3 === channel[2].values[0])
            ? 'Resposta recebida · um membro agregado já permite encaminhar'
            : 'Sem resposta · confira agregação e endereço do enlace lógico',
      },
    ],
    cases: [
      caseFor(
        channel,
        'lacp-passive',
        'Dois enlaces, nenhum agregado',
        'Os dois cabos estão conectados, mas não há port-channel utilizável.',
        'mode',
        ['lacp', 'summary'],
        ['summary', 'ping'],
        'Passive espera a iniciativa do vizinho. Configure um lado active e verifique a agregação.',
      ),
      caseFor(
        channel,
        'lacp-member',
        'O bundle funciona com um só membro',
        'A VLAN 20 passa pelo Po1, mas o segundo membro aparece suspenso após uma alteração na borda.',
        'member',
        ['summary', 'config'],
        ['summary', 'ping'],
        'O tráfego pode continuar pelo primeiro membro. Alinhe a VLAN nativa do membro incompatível e confirme os dois em P.',
      ),
      (() => {
        const c = caseFor(
          channel,
          'lacp-l3-ip',
          'Port-channel L3 ativo, vizinho inacessível',
          'O bundle roteado tem dois membros agregados. O ping ao IP 192.0.2.2 de SW2 falha.',
          'l3',
          ['summary', 'address'],
          ['address', 'ping'],
          'Configure o endereço L3 na interface lógica Po1. Os membros físicos transportam o enlace, sem endereços individuais.',
        );
        return { ...c, initial: { ...c.initial, family: 'l3' } };
      })(),
    ],
  },
  6: {
    title: 'Bancada de HSRP e VRRP',
    topology:
      'Dois roteadores na VLAN 10. R1 tem prioridade 120 e R2 tem 100. Os clientes usam o IP virtual 192.168.10.254. Cada caso usa um protocolo por vez.',
    controls: gateway,
    probes: [
      {
        id: 'hsrp',
        label: 'Consultar papéis HSRP após retorno de R1',
        run: (s) =>
          s.family === 'vrrp'
            ? 'HSRP desativado neste exercício'
            : s.preempt === 'habilitada'
              ? 'HSRP grupo 10 · R1 Active (120) · R2 Standby (100)'
              : 'HSRP grupo 10 · R1 Standby (120) · R2 Active (100)',
      },
      {
        id: 'priority',
        label: 'Conferir prioridade e preempção de R1',
        run: (s) => `R1 prioridade 120 · preempção ${s.preempt} · R2 prioridade 100`,
      },
      {
        id: 'vrrp',
        label: 'Comparar VRID e papéis VRRP',
        run: (s) =>
          s.family !== 'vrrp'
            ? 'VRRP desativado neste exercício'
            : s.group === '10'
              ? 'R1 VRID 10 Master · R2 VRID 10 Backup · VIP .254'
              : 'R1 VRID 10 Master · R2 VRID 20 Master · ambos anunciam VIP .254',
      },
      {
        id: 'client',
        label: 'Observar o gateway virtual do cliente',
        run: (s) =>
          s.family === 'vrrp' && s.group !== '10'
            ? 'VIP .254 anunciado por grupos distintos · gateway instável'
            : 'VIP .254 preservado · gateway responde',
      },
    ],
    cases: [
      caseFor(
        gateway,
        'hsrp-preempt',
        'R1 voltou, mas R2 segue Active',
        'R2 assumiu durante a falha. O gateway responde. A política pede que R1 volte a ser Active após recuperar.',
        'preempt',
        ['hsrp', 'priority'],
        ['hsrp', 'client'],
        'Prioridade maior sozinha não toma o papel Active de um vizinho em operação. Habilite a preempção de R1 para atender à política.',
      ),
      (() => {
        const c = caseFor(
          gateway,
          'vrrp-group',
          'Dois roteadores anunciam o mesmo gateway',
          'Após uma troca de roteador, cada ponta se declara Master para o mesmo IP virtual.',
          'group',
          ['vrrp', 'client'],
          ['vrrp', 'client'],
          'Os roteadores precisam participar do mesmo grupo para eleger um Master. Alinhe o VRID e confirme que sobra um Master no modelo.',
        );
        return { ...c, initial: { ...c.initial, family: 'vrrp' } };
      })(),
    ],
  },
  7: {
    title: 'Bancada de NAT e PAT',
    topology:
      '192.168.30.10 e .11 → R1 Gi0/0 (inside) → Gi0/1 (outside) → servidor 203.0.113.80:443. A tradução usa um IP público 198.51.100.5. A rota e o serviço estão válidos.',
    controls: nat,
    probes: [
      {
        id: 'interfaces',
        label: 'Ver papéis NAT das interfaces',
        run: (s) => `Gi0/0 ip nat inside\nGi0/1 ${s.direction}`,
      },
      {
        id: 'rule',
        label: 'Ver regra NAT e prefixo escolhido',
        run: (s) => `Fonte ${s.scope} → 198.51.100.5 · ${s.overload}`,
      },
      {
        id: 'translations',
        label: 'Gerar dois fluxos e consultar traduções',
        run: (s) => {
          if (s.direction !== nat[0].values[0] || s.scope !== nat[2].values[0])
            return 'Sem tradução para 192.168.30.10 e .11';
          return s.overload === 'overload'
            ? '192.168.30.10:51000 → 198.51.100.5:51000\n192.168.30.11:51000 → 198.51.100.5:51001'
            : '192.168.30.10 → 198.51.100.5 · pool de um endereço ocupado; sem tradução para .11';
        },
      },
      {
        id: 'https',
        label: 'Retestar HTTPS dos dois clientes',
        run: (s) =>
          healthy(nat, s)
            ? 'Clientes .10 e .11: HTTPS responde'
            : s.direction === nat[0].values[0] && s.scope === nat[2].values[0]
              ? 'Cliente .10 responde; .11 fica sem tradução'
              : 'Clientes .10 e .11: sem caminho traduzido',
      },
    ],
    cases: [
      caseFor(
        nat,
        'nat-outside',
        'Sessões saem sem tradução',
        'A regra inclui a LAN correta. O roteador alcança a WAN, mas os clientes não chegam ao servidor.',
        'direction',
        ['interfaces', 'translations'],
        ['translations', 'https'],
        'Marque a interface WAN como outside. A rota válida não substitui a classificação inside/outside.',
      ),
      caseFor(
        nat,
        'pat-overload',
        'Só o primeiro cliente navega',
        'Ao iniciar dois fluxos, só o primeiro obtém tradução. O pool tem um IP público.',
        'overload',
        ['rule', 'translations'],
        ['translations', 'https'],
        'Configure overload para compartilhar o endereço. Confira portas globais diferentes no caso dos dois fluxos simultâneos.',
      ),
      caseFor(
        nat,
        'nat-source',
        'Subnet correta, regra incompatível',
        'Os papéis das interfaces estão corretos, mas nenhum cliente dessa LAN aparece na tabela de traduções.',
        'scope',
        ['rule', 'translations'],
        ['translations', 'https'],
        'A regra precisa selecionar o prefixo dos clientes. O critério de origem da tradução não é uma ACL de bloqueio aplicada à interface.',
      ),
    ],
  },
  8: {
    title: 'Bancada de ACL IPv4 estendida',
    topology:
      'LAN via Gi0/0 → servidor 203.0.113.80:443. A política autoriza HTTPS só para 192.168.40.32/27. Use .45 para o teste permitido, .20 para o teste negativo de origem e .45 na porta 22 para o teste negativo de serviço.',
    controls: acl,
    probes: [
      {
        id: 'aces',
        label: 'Ler linhas da ACL',
        run: (s) => {
          const permit = `permit tcp 192.168.40.32 ${s.wildcard} host 203.0.113.80 eq 443`;
          return s.order === acl[0].values[0]
            ? `10 ${permit}\n20 deny ip any any`
            : `10 deny ip any any\n20 ${permit}`;
        },
      },
      {
        id: 'attachment',
        label: 'Conferir direção em Gi0/0',
        run: (s) => `ip access-group LAB-EDGE ${s.direction}`,
      },
      {
        id: 'allowed',
        label: 'Testar HTTPS da origem aprovada',
        run: (s) =>
          s.direction === 'out'
            ? 'Ida não filtrada; resposta bloqueada na saída para a LAN'
            : s.order === acl[0].values[0]
              ? 'Origem .45 TCP/443 → permit'
              : 'Origem .45 TCP/443 → deny (primeiro match)',
      },
      {
        id: 'denied',
        label: 'Testar origem e porta fora da política',
        run: (s) =>
          s.direction === 'out'
            ? 'Tráfego de ida não avaliado pela ACL. Retorno pode ser bloqueado.'
            : `Origem .20 TCP/443 → ${s.order === acl[0].values[0] && s.wildcard === acl[1].values[1] ? 'permit indevido' : 'deny'}\nOrigem .45 TCP/22 → deny`,
      },
    ],
    cases: [
      caseFor(
        acl,
        'acl-order',
        'HTTPS legítimo bloqueado',
        'A ACL contém o permit correto, mas a conexão de .45 falha.',
        'order',
        ['aces', 'allowed'],
        ['allowed', 'denied'],
        'O IOS para na primeira correspondência. Coloque a permissão específica antes da negação geral, e valide os testes negativos.',
      ),
      caseFor(
        acl,
        'acl-wildcard',
        'Uma origem fora do /27 passa',
        'HTTPS de .45 funciona, mas .20 também ganha acesso.',
        'wildcard',
        ['aces', 'denied'],
        ['allowed', 'denied'],
        'A wildcard 0.0.0.63 ignora seis bits. Use 0.0.0.31 para casar somente o bloco .32–.63.',
      ),
      caseFor(
        acl,
        'acl-direction',
        'A política está na direção errada',
        'O teste da origem aprovada falha depois que a ACL foi vinculada à interface LAN.',
        'direction',
        ['attachment', 'allowed'],
        ['allowed', 'denied'],
        'Na Gi0/0, as requisições vindas da LAN são ingress. Aplique in para avaliar a ida pelas regras de origem e destino.',
      ),
    ],
  },
};
