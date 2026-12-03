import type { LabProbe, LabScenario, LabState } from './access-lab-model';
import type { LabControl } from './TroubleshootingLab';

type NetworkLab = {
  title: string;
  topology: string;
  controls: LabControl[];
  probes: LabProbe[];
  cases: LabScenario[];
};
const pair = (id: string, label: string, good: string, bad: string): LabControl => ({
  id,
  label,
  values: [good, bad],
});
const caseFor = (
  controls: LabControl[],
  id: string,
  title: string,
  symptom: string,
  diagnosis: string,
  evidence: string[],
  verify: string[],
  explanation: string,
): LabScenario => ({
  id,
  title,
  symptom,
  diagnosis,
  evidence,
  verify,
  explanation,
  initial: Object.fromEntries(controls.map((c) => [c.id, c.values[c.id === diagnosis ? 1 : 0]])),
});
const healthy = (controls: LabControl[], state: LabState) =>
  controls.every((control) => state[control.id] === control.values[0]);

const dhcp = [
  pair('relay', 'Endereço do relay em VLAN 20', '10.0.0.10', '10.0.0.11'),
  pair('pool', 'Concessões disponíveis no pool', '12 livres', '0 livres'),
];
const vlan = [
  pair('trunk', 'VLANs permitidas no trunk', '10,20', '10'),
  pair('svi', 'SVI VLAN 20 no switch L3', 'habilitada', 'shutdown'),
  pair('access', 'VLAN da porta do PC', '20', '10'),
];
const routes = [
  pair('ipv4', 'R2 · rota de retorno IPv4', '192.0.2.0/24 via 10.0.12.1', 'ausente'),
  pair('ipv6', 'R2 · rota de retorno IPv6', '2001:db8:1::/64 via 2001:db8:12::1', 'ausente'),
];
const ospf = [
  pair('area', 'Área da interface de trânsito no R2', '0', '1'),
  pair('lan', 'OSPF na interface LAN do R2', 'anunciada (passiva)', 'não habilitado'),
  pair('routerId', 'Router ID de R2', '2.2.2.2', '1.1.1.1'),
];

export const networkLabs: Record<number, NetworkLab | undefined> = {
  2: {
    title: 'Bancada de DHCP relay',
    topology: 'PC VLAN 20 → R1 (relay) → DHCP 10.0.0.10 · pool 192.168.20.0/24.',
    controls: dhcp,
    probes: [
      {
        id: 'relay',
        label: 'Inspecionar relay',
        run: (s) => `Vlan20 · ip helper-address ${s.relay}`,
      },
      {
        id: 'pool',
        label: 'Consultar pool DHCP',
        run: (s) => `Pool VLAN20 192.168.20.0/24 · ${s.pool}`,
      },
      {
        id: 'client',
        label: 'Renovar concessão do PC',
        run: (s) =>
          healthy(dhcp, s)
            ? 'Discover → Offer → Request → ACK · 192.168.20.25/24 · GW 192.168.20.1'
            : 'Discover enviado · sem Offer · cliente sem concessão',
      },
    ],
    cases: [
      caseFor(
        dhcp,
        'dhcp-relay',
        'Novos clientes sem endereço',
        'A VLAN 20 alcança o gateway com endereço estático. Clientes em DHCP não recebem endereço.',
        'relay',
        ['relay', 'client'],
        ['relay', 'client'],
        'O Discover depende do relay para chegar ao servidor fora da VLAN. Aponte ao servidor 10.0.0.10 e valide até o ACK.',
      ),
      caseFor(
        dhcp,
        'dhcp-pool',
        'Fila de estações sem concessão',
        'Estações com concessão válida continuam funcionando. As estações novas não recebem Offer.',
        'pool',
        ['relay', 'pool', 'client'],
        ['pool', 'client'],
        'O relay aponta ao servidor certo. O pool esgotado impede novas ofertas. Valide o espaço disponível e renove uma estação.',
      ),
    ],
  },
  4: {
    title: 'Bancada de VLAN, trunk e SVI',
    topology:
      'PC-20 → SW1 acesso Gi0/2 → trunk Gi0/1 → SW2 L3 (Vlan20 192.168.20.1). Outra porta ativa mantém a VLAN 20 operacional no SW2.',
    controls: vlan,
    probes: [
      {
        id: 'trunk',
        label: 'Ver trunk e lista permitida',
        run: (s) => `Gi0/1 mode trunk · VLANs allowed: ${s.trunk}`,
      },
      {
        id: 'svi',
        label: 'Ver estado da SVI',
        run: (s) =>
          `Vlan20 192.168.20.1 · ${s.svi === 'habilitada' ? 'up/up' : 'administratively down/down'}`,
      },
      {
        id: 'access',
        label: 'Ver VLAN da porta do PC',
        run: (s) => `Gi0/2 access vlan ${s.access}`,
      },
      {
        id: 'ping',
        label: 'Testar gateway da VLAN 20',
        run: (s) =>
          healthy(vlan, s) ? '192.168.20.1 · resposta ICMP' : '192.168.20.1 · sem resposta',
      },
    ],
    cases: [
      caseFor(
        vlan,
        'vlan-trunk',
        'VLAN 20 isolada entre switches',
        'A VLAN 10 funciona entre os switches. O PC da VLAN 20 não alcança seu gateway.',
        'trunk',
        ['trunk', 'svi'],
        ['trunk', 'ping'],
        'A VLAN 20 precisa cruzar o enlace 802.1Q. Adicione-a sem remover a VLAN 10.',
      ),
      caseFor(
        vlan,
        'vlan-svi',
        'Enlace ativo, gateway indisponível',
        'A VLAN passa pelo trunk, mas os clientes não alcançam o gateway do SW2.',
        'svi',
        ['trunk', 'svi'],
        ['svi', 'ping'],
        'A interface virtual está administrativamente desativada. Habilite a SVI e valide da perspectiva do cliente.',
      ),
      caseFor(
        vlan,
        'vlan-access',
        'Um único PC isolado',
        'Os outros clientes alcançam o gateway. O PC afetado foi movido para a Gi0/2.',
        'access',
        ['access', 'trunk'],
        ['access', 'ping'],
        'A porta access posiciona quadros sem tag na VLAN configurada. Mova apenas a porta do cliente para a VLAN 20.',
      ),
    ],
  },
  3: {
    title: 'Bancada de rotas IPv4 e IPv6',
    topology:
      'PC-A → R1 → R2 → PC-B. LANs IPv4 192.0.2.0/24 e 198.51.100.0/24. LANs IPv6 2001:db8:1::/64 e 2001:db8:2::/64. R1 conhece ambas as LANs de destino. Sem rota default.',
    controls: routes,
    probes: [
      {
        id: 'ipv4',
        label: 'Ver rota IPv4 em R2',
        run: (s) => `show ip route 192.0.2.10 → ${s.ipv4}`,
      },
      {
        id: 'ipv6',
        label: 'Ver rota IPv6 em R2',
        run: (s) => `show ipv6 route 2001:db8:1::10 → ${s.ipv6}`,
      },
      {
        id: 'ping',
        label: 'Testar IPv4 e IPv6 a partir de PC-A',
        run: (s) =>
          `IPv4: ${s.ipv4 === routes[0].values[0] ? 'responde' : 'timeout'}\nIPv6: ${s.ipv6 === routes[1].values[0] ? 'responde' : 'timeout'}`,
      },
    ],
    cases: [
      caseFor(
        routes,
        'route-ipv4',
        'IPv6 funciona; IPv4 expira',
        'R1 conhece o destino IPv4 remoto. O pedido ICMP chega ao PC-B, mas a resposta não volta.',
        'ipv4',
        ['ipv4', 'ping'],
        ['ipv4', 'ping'],
        'A rota de ida já funciona. A tabela IPv4 em R2 precisa da LAN de origem pelo próximo salto R1.',
      ),
      caseFor(
        routes,
        'route-ipv6',
        'IPv4 funciona; IPv6 expira',
        'Os endereços IPv6 de trânsito respondem. A comunicação IPv6 entre as LANs não funciona.',
        'ipv6',
        ['ipv6', 'ping'],
        ['ipv6', 'ping'],
        'Teste a partir da LAN. A informação para o prefixo de retorno precisa estar na tabela IPv6 de R2.',
      ),
    ],
  },
  6: {
    title: 'Bancada de OSPFv2 e OSPFv3',
    topology:
      'R1 ↔ R2 em enlace ponto a ponto na área 0. LAN remota IPv4 192.168.20.0/24 ou IPv6 2001:db8:20::/64. R1 usa Router ID 1.1.1.1.',
    controls: ospf,
    probes: [
      {
        id: 'neighbor',
        label: 'Ver vizinhança OSPF em R1',
        run: (s) =>
          s.area === '0' && s.routerId !== '1.1.1.1'
            ? `2.2.2.2 FULL/- via ${s.family === 'v3' ? 'fe80::2' : '10.0.12.2'}`
            : 'Nenhum vizinho de R1',
      },
      {
        id: 'area',
        label: 'Comparar área no trânsito',
        run: (s) => `R1 área 0 · R2 área ${s.area}`,
      },
      {
        id: 'route',
        label: 'Consultar rota OSPF da LAN remota',
        run: (s) =>
          healthy(ospf, s)
            ? s.family === 'v3'
              ? 'O 2001:db8:20::/64 [110/2] via fe80::2, Gi0/1'
              : 'O 192.168.20.0/24 [110/2] via 10.0.12.2'
            : 'Prefixo da LAN remota ausente da RIB',
      },
      {
        id: 'lan',
        label: 'Ver OSPF na LAN do R2',
        run: (s) =>
          `Gi0/0 ${s.family === 'v3' ? '2001:db8:20::1/64' : '192.168.20.1/24'} · ${s.lan}`,
      },
      { id: 'routerId', label: 'Comparar Router IDs', run: (s) => `R1 1.1.1.1 · R2 ${s.routerId}` },
      {
        id: 'ping',
        label: 'Testar host da LAN remota',
        run: (s) =>
          `${s.family === 'v3' ? '2001:db8:20::10' : '192.168.20.10'} · ${healthy(ospf, s) ? 'resposta ICMP' : 'sem rota em R1'}`,
      },
    ],
    cases: [
      caseFor(
        ospf,
        'ospf-area',
        'Sem vizinhança em trânsito IPv4',
        'Os endereços de trânsito respondem via rota conectada; R1 não aprende a LAN de R2.',
        'area',
        ['neighbor', 'area'],
        ['neighbor', 'route', 'ping'],
        'OSPF exige a mesma área no enlace. Restaure área 0 e verifique FULL, rota instalada e tráfego.',
      ),
      caseFor(
        ospf,
        'ospf-lan',
        'Vizinho Full, LAN ausente',
        'A adjacência está Full. O tráfego para a LAN de R2 ainda falha.',
        'lan',
        ['neighbor', 'route', 'lan'],
        ['neighbor', 'route', 'ping'],
        'Full prova a adjacência. Habilite OSPF na LAN passiva para anunciar seu prefixo sem enviar Hellos na LAN.',
      ),
      (() => {
        const scenario = caseFor(
          ospf,
          'ospfv3-id',
          'OSPFv3 sem vizinho',
          'R1 e R2 chegam às link-locals no trânsito IPv6. A vizinhança OSPFv3 não se forma e R1 não aprende a LAN remota.',
          'routerId',
          ['neighbor', 'area', 'routerId'],
          ['neighbor', 'route', 'ping'],
          'O Router ID permanece um identificador de 32 bits no OSPFv3 e deve ser único. Corrija o ID de R2; o próximo salto IPv6 da rota usa link-local.',
        );
        return { ...scenario, initial: { ...scenario.initial, family: 'v3' } };
      })(),
    ],
  },
};
