import type { LabCheck, LabCorrection, LegacyLabId } from './lab-records';

type CcnaLabId = Exclude<LegacyLabId, 'kcna-node' | 'kcna-service'>;
type Rule = { title: string; pattern: RegExp };
const connected = (prefix: string) =>
  new RegExp('^C\\s+' + prefix.replaceAll('.', '\\.') + '\\s+is directly connected,', 'mi');
const route = (code: string, prefix: string) =>
  new RegExp(
    '^' +
      code +
      '\\s+' +
      prefix.replaceAll('.', '\\.') +
      '\\s+\\[\\d+/\\d+\\]\\s+via 10\\.0\\.12\\.2(?:[,\\s]|$)',
    'mi',
  );
export const ccnaEvidence = {
  'ccna-subnet': {
    week: 2,
    title: 'Subnetting /28',
    commands: 'No R1, execute show ip route e salve a saída em subnet.txt.',
    rules: [
      {
        title: '192.168.7.160/28 aparece como rede diretamente conectada.',
        pattern: connected('192.168.7.160/28'),
      },
      {
        title: '192.168.7.176/28 aparece como outra rede diretamente conectada.',
        pattern: connected('192.168.7.176/28'),
      },
    ],
  },
  'ccna-static': {
    week: 3,
    title: 'Rotas estáticas',
    commands:
      'No R1, execute show ip route e ping 192.168.20.10. Salve as duas saídas em rotas.txt.',
    rules: [
      {
        title: 'Rota estática 192.168.20.0/24 via 10.0.12.2.',
        pattern: route('S', '192.168.20.0/24'),
      },
      {
        title: 'Ping para 192.168.20.10 com 100% de sucesso na mesma execução.',
        pattern:
          /Sending [^\n]* to 192\.168\.20\.10,\s*timeout[^\n]*\n(?:[^\n]*\n){0,4}\s*Success rate is 100 percent \(([1-9][0-9]*)\/\1\)/i,
      },
    ],
  },
  'ccna-stp': {
    week: 5,
    title: 'Rapid PVST+',
    commands:
      'Com todos os enlaces ativos, execute show spanning-tree vlan 10 no switch que tem a porta alternada. Salve em stp.txt.',
    rules: [
      {
        title: 'VLAN 10 em RSTP com uma porta Root em forwarding.',
        pattern:
          /^VLAN0010\s*\n\s*Spanning tree enabled protocol rstp\b[^]*?^\s*\S+\s+Root\s+FWD\b/im,
      },
      {
        title: 'Porta alternate em blocking/discarding na VLAN 10.',
        pattern: /^VLAN0010\s*\n[^]*?^\s*\S+\s+Altn\s+(?:BLK|Discarding)\b/im,
      },
    ],
  },
  'ccna-ospf': {
    week: 6,
    title: 'OSPFv2',
    commands:
      'No R1, execute show ip ospf neighbor e show ip route ospf. Salve as duas saídas em ospf.txt.',
    rules: [
      {
        title: 'Vizinho 2.2.2.2 em FULL, identificado pelo endereço 10.0.12.2.',
        pattern: /^\s*2\.2\.2\.2\s+\d+\s+FULL(?:\/\S+|\/-)?\s+\d+:\d+:\d+\s+10\.0\.12\.2\s+\S+/im,
      },
      {
        title: 'Rota OSPF 192.168.20.0/24 instalada por 10.0.12.2.',
        pattern: route('O', '192.168.20.0/24'),
      },
    ],
  },
} satisfies Record<CcnaLabId, { week: number; title: string; commands: string; rules: Rule[] }>;

export function ccnaChecks(id: CcnaLabId, input: string): LabCheck[] {
  const output = input.replace(/\r\n?/g, '\n');
  const section =
    id === 'ccna-stp'
      ? (output.match(/^VLAN0010\b[^]*?(?=^VLAN\d+\b|(?![^]))/im)?.[0] ?? '')
      : output;
  return ccnaEvidence[id].rules.map((rule) => ({
    text: rule.title,
    pass: rule.pattern.test(section),
  }));
}

export function correctCcnaEvidence(id: CcnaLabId, input: string): LabCorrection {
  return input.trim() && !input.includes('\0')
    ? { checks: ccnaChecks(id, input) }
    : { error: 'O TXT está vazio ou não contém texto legível.' };
}
