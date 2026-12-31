import { field, type BuildLabDefinition } from './build-lab-model';
import { ccnaFoundationLabs } from './ccna-foundation-labs';

export const ccnaBuildLabs: BuildLabDefinition[] = [
  ...ccnaFoundationLabs,
  {
    id: 'ccna-build-dhcp',
    week: 2,
    title: 'DHCP para uma LAN nova',
    scenario: (mode) => {
      const lan = mode === 'guided' ? '192.0.2' : '198.51.100';
      return {
        topology: `R1 Gi0/0 — switch — PC. Rede ${lan}.0/24, gateway .1, reserva de .1 a .20. O pool deve se chamar LAN e entregar DNS 203.0.113.53. R1 também é o servidor DHCP. O PC inicia sem IP.`,
        steps: [
          {
            title: 'Levante o gateway',
            fields: [
              field(
                'lan',
                'R1 · interface Gi0/0',
                'No modo de interface, atribua IP e máscara. Retire o shutdown administrativo.',
                `ip address ${lan}.1 255.255.255.0\nno shutdown`,
                'commands',
              ),
            ],
          },
          {
            title: 'Reserve endereços e crie o pool',
            fields: [
              field(
                'exclude',
                'R1 · configuração global',
                'Exclua toda a faixa reservada. Crie o contexto do pool LAN.',
                `ip dhcp excluded-address ${lan}.1 ${lan}.20\nip dhcp pool LAN`,
                'ordered',
              ),
              field(
                'pool',
                'R1 · pool LAN',
                'No modo dhcp-config, informe rede/máscara, roteador padrão e DNS.',
                `network ${lan}.0 255.255.255.0\ndefault-router ${lan}.1\ndns-server 203.0.113.53`,
                'commands',
              ),
              field(
                'pc',
                'PC · modo IPv4',
                'Coloque o cliente em modo DHCP para solicitar a concessão.',
                'DHCP',
              ),
            ],
          },
        ],
        checks: [
          {
            name: 'Gateway ativo',
            needs: ['lan'],
            success: `Gi0/0 up e gateway ${lan}.1 disponível.`,
            failure: 'Confira o IP, a máscara e o estado administrativo de Gi0/0.',
          },
          {
            name: 'Concessão e endereços reservados',
            needs: ['lan', 'exclude', 'pool', 'pc'],
            success: 'O PC recebe IP do pool fora da reserva, gateway e DNS.',
            failure:
              'A configuração atual não comprova concessão com as opções e exclusões pedidas.',
          },
        ],
      };
    },
  },
  {
    id: 'ccna-build-vlan',
    week: 4,
    title: 'VLAN, trunk e gateway SVI',
    scenario: (mode) => {
      const vlan = mode === 'guided' ? 20 : 30;
      const lan = mode === 'guided' ? '192.0.2' : '198.51.100';
      const trunk = field(
        'trunk',
        'Gi0/1 · trunk 802.1Q',
        'Force o modo trunk e permita somente a VLAN do enunciado.',
        `switchport mode trunk\nswitchport trunk allowed vlan ${vlan}`,
        'commands',
      );
      return {
        topology: `PC ligado a SW1 Fa0/10. SW1 Gi0/1 ↔ SW2 Gi0/1. O PC já usa ${lan}.10/24 e gateway ${lan}.1. Crie VLAN ${vlan} nos dois switches, trunk apenas com essa VLAN e gateway SVI no SW2. Os enlaces estão fisicamente ativos.`,
        steps: [
          {
            title: 'Separe a porta do PC',
            fields: [
              field(
                'v1',
                'SW1 · configuração global',
                'Crie a VLAN antes de atribuí-la à porta de acesso.',
                `vlan ${vlan}`,
                'commands',
              ),
              field(
                'edge',
                'SW1 · Fa0/10',
                'Defina modo access e atribua a VLAN sem tagging na porta do PC.',
                `switchport mode access\nswitchport access vlan ${vlan}`,
                'commands',
              ),
            ],
          },
          {
            title: 'Transporte a VLAN entre switches',
            fields: [
              { ...trunk, id: 't1', label: 'SW1 · Gi0/1' },
              field(
                'v2',
                'SW2 · configuração global',
                'Crie a mesma VLAN na outra ponta do trunk.',
                `vlan ${vlan}`,
                'commands',
              ),
              { ...trunk, id: 't2', label: 'SW2 · Gi0/1' },
            ],
          },
          {
            title: 'Configure o gateway',
            fields: [
              field(
                'svi',
                `SW2 · interface Vlan${vlan}`,
                'Atribua o IPv4/máscara do gateway e habilite a SVI.',
                `ip address ${lan}.1 255.255.255.0\nno shutdown`,
                'commands',
              ),
            ],
          },
        ],
        checks: [
          {
            name: 'VLAN transportada',
            needs: ['v1', 'edge', 't1', 'v2', 't2'],
            success: `VLAN ${vlan} ativa no acesso e permitida nas duas pontas.`,
            failure: 'Confira VLAN local, porta access e VLAN permitida nas duas pontas.',
          },
          {
            name: 'Ping ao gateway',
            needs: ['v1', 'edge', 't1', 'v2', 't2', 'svi'],
            success: 'O PC alcança a SVI pela VLAN configurada.',
            failure: 'O caminho entre a porta access e a SVI ainda não satisfaz o cenário.',
          },
        ],
      };
    },
  },
  ...(['static', 'ospf'] as const).map((protocol): BuildLabDefinition => ({
    id: `ccna-build-${protocol}`,
    week: protocol === 'static' ? 3 : 6,
    title: protocol === 'static' ? 'Rotas estáticas de ida e volta' : 'OSPFv2 em área única',
    scenario: (mode) => {
      const left = mode === 'guided' ? '192.0.2' : '10.30.10';
      const right = mode === 'guided' ? '198.51.100' : '10.30.20';
      const area = mode === 'guided' ? '0' : '20';
      const ospf = protocol === 'ospf';
      const interfaceConfig = (id: string, label: string, ip: string, transit = false) =>
        field(
          id,
          label,
          'Atribua IPv4/máscara conforme o desenho e habilite a interface.',
          `ip address ${ip} ${transit ? '255.255.255.252' : '255.255.255.0'}\nno shutdown`,
          'commands',
        );
      const routing = (
        id: string,
        router: string,
        local: string,
        remote: string,
        number: number,
      ) =>
        ospf
          ? field(
              id,
              `${router} · router ospf 1`,
              'Configure router-id, torne Gi0/0 passiva e inclua LAN e enlace com suas wildcards na mesma área.',
              `router-id ${number}.${number}.${number}.${number}\npassive-interface GigabitEthernet0/0\nnetwork ${local}.0 0.0.0.255 area ${area}\nnetwork 10.0.12.0 0.0.0.3 area ${area}`,
              'commands',
              [
                `router-id ${number}.${number}.${number}.${number}\npassive-interface Gi0/0\nnetwork ${local}.0 0.0.0.255 area ${area}\nnetwork 10.0.12.0 0.0.0.3 area ${area}`,
              ],
            )
          : field(
              id,
              `${router} · configuração global`,
              'Adicione uma rota para a LAN remota via endereço do vizinho no enlace.',
              `ip route ${remote}.0 255.255.255.0 10.0.12.${number === 1 ? 2 : 1}`,
              'commands',
            );
      return {
        topology: `PC-A ${left}.10/24 ↔ R1 Gi0/0 (${left}.1/24). R1 Gi0/1 10.0.12.1/30 ↔ R2 Gi0/1 10.0.12.2/30. R2 Gi0/0 ${right}.1/24 ↔ PC-B ${right}.10/24. PCs já têm seus gateways. ${ospf ? `Use processo 1, área ${area}, router IDs 1.1.1.1 e 2.2.2.2 e LANs passivas. Enlace Ethernet broadcast.` : 'Use rotas específicas nos dois sentidos, via próximo salto IPv4.'}`,
        steps: [
          {
            title: 'Configure as quatro interfaces',
            fields: [
              interfaceConfig('left', 'R1 · Gi0/0', left + '.1'),
              interfaceConfig('r1link', 'R1 · Gi0/1', '10.0.12.1', true),
              interfaceConfig('r2link', 'R2 · Gi0/1', '10.0.12.2', true),
              interfaceConfig('right', 'R2 · Gi0/0', right + '.1'),
            ],
          },
          {
            title: ospf ? 'Anuncie as duas LANs' : 'Configure a ida e a volta',
            fields: [
              routing('forward', 'R1', left, right, 1),
              routing('return', 'R2', right, left, 2),
            ],
          },
        ],
        checks: [
          {
            name: 'Enlace entre roteadores',
            needs: ['r1link', 'r2link'],
            success: 'Os vizinhos estão na mesma /30 e as interfaces foram habilitadas.',
            failure: 'O enlace requer endereços distintos da mesma /30 e interfaces habilitadas.',
          },
          {
            name: 'PC-A ↔ PC-B',
            needs: ['left', 'right', 'r1link', 'r2link', 'forward', 'return'],
            success: ospf
              ? 'Adjacência Full no enlace e rotas OSPF para as LANs remotas, com ida e volta.'
              : 'Os dois roteadores têm rota estática para a LAN oposta. O caminho é bidirecional.',
            failure: 'Confira as LANs e o roteamento em ambas as pontas. O retorno é necessário.',
          },
        ],
      };
    },
  })),
  {
    id: 'ccna-build-pat',
    week: 7,
    title: 'PAT para uma LAN sem saída',
    scenario: (mode) => {
      const net = mode === 'guided' ? '192.0.2' : '198.51.100';
      return {
        topology: `R1 Gi0/0 liga a LAN ${net}.0/24. R1 Gi0/1 liga o provedor, com IPv4 203.0.113.2. Interfaces e roteamento funcionam. Configure PAT na interface externa para permitir que dois clientes compartilhem 203.0.113.2. Use ACL de seleção número 10; nenhum outro prefixo deve ser traduzido.`,
        steps: [
          {
            title: 'Identifique as duas zonas do NAT',
            fields: [
              field(
                'inside',
                'R1 · Gi0/0',
                'Marque a interface voltada para os clientes como inside.',
                'ip nat inside',
                'commands',
              ),
              field(
                'outside',
                'R1 · Gi0/1',
                'Marque a interface voltada para o provedor como outside.',
                'ip nat outside',
                'commands',
              ),
            ],
          },
          {
            title: 'Defina o conjunto de endereços e habilite PAT',
            fields: [
              field(
                'select',
                'R1 · configuração global · seleção da origem',
                'Use uma ACL padrão numerada para identificar somente a LAN /24.',
                `access-list 10 permit ${net}.0 0.0.0.255`,
                'commands',
              ),
              field(
                'pat',
                'R1 · configuração global · regra NAT',
                'Configure a tradução de origem com lista 10, interface Gi0/1 e overload.',
                'ip nat inside source list 10 interface GigabitEthernet0/1 overload',
                'commands',
                ['ip nat inside source list 10 interface Gi0/1 overload'],
              ),
            ],
          },
        ],
        checks: [
          {
            name: 'Interfaces NAT',
            needs: ['inside', 'outside'],
            success: 'O fluxo dos clientes cruza de inside para outside.',
            failure: 'Confira a função de cada interface no sentido cliente → provedor.',
          },
          {
            name: 'Duas traduções concorrentes',
            needs: ['inside', 'outside', 'select', 'pat'],
            success:
              'Clientes compartilham 203.0.113.2 com portas distintas. Origens fora da LAN não são traduzidas.',
            failure: 'Confira ACL de origem, interface global e overload.',
          },
        ],
      };
    },
  },
  {
    id: 'ccna-build-acl',
    week: 8,
    title: 'ACL IPv4 para um serviço novo',
    scenario: (mode) => {
      const net = mode === 'guided' ? '192.0.2' : '198.51.100';
      const host = mode === 'guided' ? '203.0.113.20' : '203.0.113.40';
      return {
        topology: `Os clientes ${net}.32/28 entram por R1 Gi0/0. O roteamento já funciona. Crie ACL estendida WEB para permitir somente TCP/443 desse bloco até ${host}. Termine com negação explícita registrada em log. Aplique na entrada da Gi0/0.`,
        steps: [
          {
            title: 'Crie a política no roteador',
            fields: [
              field(
                'acl',
                'R1 · configuração global',
                'Crie a ACL IPv4 nomeada do tipo extended.',
                'ip access-list extended WEB',
                'commands',
              ),
              field(
                'aces',
                'R1 · lista WEB',
                'Escreva as ACEs em ordem. A wildcard de /28 é 0.0.0.15; use destino host e porta 443.',
                `permit tcp ${net}.32 0.0.0.15 host ${host} eq 443\ndeny ip any any log`,
                'ordered',
                [`10 permit tcp ${net}.32 0.0.0.15 host ${host} eq 443\n20 deny ip any any log`],
              ),
            ],
          },
          {
            title: 'Aplique no ponto de entrada',
            fields: [
              field(
                'attach',
                'R1 · Gi0/0',
                'Vincule WEB na direção inbound, antes do encaminhamento.',
                'ip access-group WEB in',
                'commands',
              ),
            ],
          },
        ],
        checks: [
          {
            name: 'HTTPS da origem autorizada',
            needs: ['acl', 'aces', 'attach'],
            success: 'TCP/443 tem correspondência na primeira ACE e passa.',
            failure:
              'A política requerida ainda não é demonstrada. Confira ordem, wildcard, destino e direção.',
          },
          {
            name: 'HTTP e origens externas',
            needs: ['acl', 'aces', 'attach'],
            success: 'O restante encontra a negação explícita e é registrado.',
            failure: 'O isolamento e o registro exigidos ainda não estão demonstrados.',
          },
        ],
      };
    },
  },
];
