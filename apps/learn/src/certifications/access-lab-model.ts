export type LabState = Record<string, string>;
export type LabProbe = { id: string; label: string; run: (state: LabState) => string };
export type LabScenario = {
  id: string;
  title: string;
  symptom: string;
  initial: LabState;
  diagnosis: string;
  explanation: string;
  evidence: string[];
  verify: string[];
  command?: { context: string; expected: string };
};

export const aaaControls = [
  { id: 'server', label: 'Disponibilidade do RADIUS', values: ['Disponível', 'Sem resposta'] },
  { id: 'identity', label: 'Perfil de teste remoto', values: ['Válido', 'Rejeitado'] },
  { id: 'method', label: 'Lista de autenticação VTY', values: ['RADIUS', 'RADIUS → local'] },
  { id: 'local', label: 'Identidade local de emergência', values: ['Válida', 'Inválida'] },
  { id: 'role', label: 'Autorização de operação', values: ['Somente leitura', 'Operador'] },
  { id: 'audit', label: 'Coleta de accounting', values: ['Ativa', 'Inativa'] },
];

function login(s: LabState) {
  if (s.server === 'Disponível')
    return s.identity === 'Válido' ? 'Acesso remoto aceito' : 'Acesso negado por Access-Reject';
  return s.method === 'RADIUS → local' && s.local === 'Válida'
    ? 'Acesso local de emergência aceito'
    : 'Login indisponível';
}

export const aaaProbes: LabProbe[] = [
  {
    id: 'radius',
    label: 'Consultar resposta RADIUS',
    run: (s) =>
      s.server === 'Sem resposta'
        ? 'Access-Request → timeout após tentativas'
        : s.identity === 'Válido'
          ? 'Access-Request → Access-Accept'
          : 'Access-Request → Access-Reject',
  },
  {
    id: 'vty',
    label: 'Inspecionar lista e identidade local',
    run: (s) => `VTY = ${s.method}\nIdentidade local de teste = ${s.local}`,
  },
  { id: 'login', label: 'Testar login', run: login },
  {
    id: 'operation',
    label: 'Testar operação autorizada',
    run: (s) =>
      !login(s).endsWith('aceito')
        ? 'Sem sessão para validar'
        : s.role === 'Operador'
          ? 'Operação permitida pela política'
          : 'Operação negada: sessão somente leitura',
  },
  {
    id: 'audit',
    label: 'Testar início e fim de sessão',
    run: (s) =>
      !login(s).endsWith('aceito')
        ? 'Nenhuma sessão iniciada'
        : s.audit === 'Ativa'
          ? 'Accounting: Start e Stop registrados'
          : 'Sessão abriu e encerrou; ausência de registros Start/Stop',
  },
];

const aaaBase = {
  server: 'Disponível',
  identity: 'Válido',
  method: 'RADIUS → local',
  local: 'Válida',
  role: 'Operador',
  audit: 'Ativa',
};
export const aaaCases: LabScenario[] = [
  {
    id: 'reject',
    title: 'Acesso remoto negado',
    symptom:
      'O servidor central está no caminho de gestão. A conta de teste deveria entrar pela política remota sem usar a conta de emergência.',
    initial: { ...aaaBase, identity: 'Rejeitado' },
    diagnosis: 'identity',
    explanation:
      'Access-Reject encerra a lista. Corrija a identidade de teste no método remoto e confira a operação autorizada.',
    evidence: ['radius', 'vty'],
    verify: ['login', 'operation'],
  },
  {
    id: 'fallback',
    title: 'Plantão sem acesso de gestão',
    symptom:
      'Há manutenção programada no servidor central. A conta de emergência foi previamente autorizada e deve funcionar enquanto durar a janela.',
    initial: { ...aaaBase, server: 'Sem resposta', method: 'RADIUS' },
    diagnosis: 'method',
    explanation:
      'A indisponibilidade permite seguir a lista; só RADIUS não oferece um segundo método. A validação deve demonstrar acesso local enquanto o servidor continua indisponível.',
    evidence: ['radius', 'vty'],
    verify: ['login'],
  },
  {
    id: 'role',
    title: 'Sessão abre, tarefa falha',
    symptom:
      'A identidade do operador foi aprovada para uma tarefa de manutenção, mas o roteador recusa a operação após o login.',
    initial: { ...aaaBase, role: 'Somente leitura' },
    diagnosis: 'role',
    explanation:
      'A autenticação passou. Ajuste o papel específico autorizado para a tarefa e valide o resultado com a mesma identidade.',
    evidence: ['login', 'operation'],
    verify: ['operation'],
  },
  {
    id: 'audit',
    title: 'Sessão sem trilha',
    symptom:
      'O operador entra e executa a tarefa. A auditoria precisa reconciliar o início e o fim da sessão.',
    initial: { ...aaaBase, audit: 'Inativa' },
    diagnosis: 'audit',
    explanation:
      'A ausência de Start/Stop afeta o accounting. Acesse, encerre e confira os dois eventos com o mesmo fluxo.',
    evidence: ['login', 'audit'],
    verify: ['audit'],
  },
];

export const wirelessControls = [
  {
    id: 'security',
    label: 'Perfil de segurança do cliente',
    values: ['Compatível', 'Incompatível'],
  },
  { id: 'vlan', label: 'VLAN do SSID no uplink', values: ['30 permitida', '30 ausente'] },
  { id: 'pool', label: 'Concessões no pool DHCP', values: ['Disponíveis', 'Esgotadas'] },
  {
    id: 'dns',
    label: 'Resolvedor anunciado ao cliente',
    values: ['192.168.30.53', '192.168.30.54'],
  },
  { id: 'channel', label: 'Canal de 2,4 GHz na bancada', values: ['6 ocupado', '11 livre'] },
];

function address(s: LabState) {
  return s.security === 'Compatível' && s.vlan === '30 permitida' && s.pool === 'Disponíveis';
}
export const wirelessProbes: LabProbe[] = [
  {
    id: 'client',
    label: 'Consultar associação e segurança',
    run: (s) =>
      s.security === 'Compatível'
        ? 'SSID LAB-CCNA visível | associação aceita | segurança concluída'
        : 'SSID LAB-CCNA visível | associação aceita | negociação de segurança falhou',
  },
  {
    id: 'uplink',
    label: 'Inspecionar uplink e pool',
    run: (s) => `SSID LAB-CCNA mapeado para VLAN 30\nUplink: ${s.vlan}\nPool: ${s.pool}`,
  },
  {
    id: 'dhcp',
    label: 'Renovar concessão DHCP',
    run: (s) =>
      address(s)
        ? `Discover → Offer → Request → ACK\n192.168.30.20/24 | gateway .1 | DNS ${s.dns}`
        : s.security === 'Incompatível'
          ? 'Negociação de segurança incompleta. DHCP ainda não começou.'
          : 'Discover sem Offer. Compare VLAN no uplink e disponibilidade do pool.',
  },
  {
    id: 'ip',
    label: 'Testar gateway e serviço por IP',
    run: (s) =>
      address(s)
        ? 'Ping 192.168.30.1 responde | HTTPS de teste por IP acessível'
        : 'Cliente sem concessão válida',
  },
  {
    id: 'dns',
    label: 'Resolver nome e testar serviço',
    run: (s) =>
      !address(s)
        ? 'Cliente sem concessão válida'
        : s.dns === '192.168.30.53'
          ? 'portal.lab.example → 192.168.30.80 | HTTPS por nome responde'
          : 'Consulta a 192.168.30.54 expira',
  },
  {
    id: 'rf',
    label: 'Medir sinal, ruído e retransmissões',
    run: (s) =>
      s.channel === '6 ocupado'
        ? 'RSSI −55 dBm | ruído −72 dBm | SNR 17 dB | retransmissões 27% | canal 6 ocupado'
        : 'RSSI −55 dBm | ruído −94 dBm | SNR 39 dB | retransmissões 3% | canal 11 livre',
  },
];
const wifiBase = {
  security: 'Compatível',
  vlan: '30 permitida',
  pool: 'Disponíveis',
  dns: '192.168.30.53',
  channel: '11 livre',
};
export const wirelessCases: LabScenario[] = [
  {
    id: 'security',
    title: 'SSID visível, cliente não entra',
    symptom: 'Um laptop recém-configurado vê a rede lab. Outros clientes continuam conectados.',
    initial: { ...wifiBase, security: 'Incompatível' },
    diagnosis: 'security',
    explanation:
      'Associação aceita e segurança incompleta apontam para o perfil do cliente. Valide segurança e concessão após corrigir.',
    evidence: ['client', 'dhcp'],
    verify: ['client', 'dhcp'],
  },
  {
    id: 'vlan',
    title: 'Conectado sem endereço',
    symptom:
      'Clientes do SSID LAB-CCNA ficaram sem IPv4 após a troca do switch. O pool deveria atender a sala.',
    initial: { ...wifiBase, vlan: '30 ausente' },
    diagnosis: 'vlan',
    explanation:
      'O cliente conclui segurança, mas o Discover não atravessa o uplink na VLAN 30. Permita essa VLAN e renove a concessão.',
    evidence: ['dhcp', 'uplink'],
    verify: ['dhcp', 'ip'],
  },
  {
    id: 'pool',
    title: 'Novos clientes aguardam concessão',
    symptom:
      'A turma chegou e novas estações ficaram sem endereço. Clientes com concessão anterior continuam operando.',
    initial: { ...wifiBase, pool: 'Esgotadas' },
    diagnosis: 'pool',
    explanation:
      'VLAN presente com pool esgotado explica falta de Offer. Restabeleça endereços disponíveis sem conflito e valide a renovação.',
    evidence: ['dhcp', 'uplink'],
    verify: ['dhcp', 'ip'],
  },
  {
    id: 'dns',
    title: 'Portal funciona somente por IP',
    symptom:
      'O portal interno está no ar, mas o laptop não abre o endereço por nome após renovar a concessão.',
    initial: { ...wifiBase, dns: '192.168.30.54' },
    diagnosis: 'dns',
    explanation:
      'Caminho IP disponível e consulta expirada isolam a resolução. Corrija o DNS fornecido pelo DHCP e renove a concessão antes de testar por nome.',
    evidence: ['ip', 'dns'],
    verify: ['dhcp', 'dns'],
  },
  {
    id: 'rf',
    title: 'Sinal forte e chamadas instáveis',
    symptom:
      'Conexão e acesso básico funcionam, mas a chamada falha no horário de pico. O levantamento da bancada mostra outra opção de canal permitida.',
    initial: { ...wifiBase, channel: '6 ocupado' },
    diagnosis: 'channel',
    explanation:
      'RSSI sozinho não mede qualidade. Com sinal igual, o ruído menor aumenta o SNR e as retransmissões caem neste modelo. Compare antes/depois sob a mesma carga.',
    evidence: ['rf', 'ip'],
    verify: ['rf', 'ip'],
  },
];
