import type { BuildLabDefinition, BuildMode } from './build-lab-model';
import type { LabCorrection } from './lab-records';

type Target = [device: string, context?: string];
const labTargets: Record<string, Record<string, Target>> = {
  edge: { edge: ['R1', 'interface GigabitEthernet0/0'] },
  packet: {
    left: ['R1', 'interface GigabitEthernet0/0'],
    right: ['R1', 'interface GigabitEthernet0/1'],
  },
  vlsm: {
    left: ['R1', 'interface GigabitEthernet0/0'],
    right: ['R1', 'interface GigabitEthernet0/1'],
  },
  dhcp: {
    lan: ['R1', 'interface GigabitEthernet0/0'],
    exclude: ['R1'],
    pool: ['R1', 'ip dhcp pool LAN'],
  },
  vlan: {
    v1: ['SW1'],
    edge: ['SW1', 'interface FastEthernet0/10'],
    t1: ['SW1', 'interface GigabitEthernet0/1'],
    v2: ['SW2'],
    t2: ['SW2', 'interface GigabitEthernet0/1'],
    svi: ['SW2', 'interface Vlan20'],
  },
  static: {
    left: ['R1', 'interface GigabitEthernet0/0'],
    r1link: ['R1', 'interface GigabitEthernet0/1'],
    right: ['R2', 'interface GigabitEthernet0/0'],
    r2link: ['R2', 'interface GigabitEthernet0/1'],
    forward: ['R1'],
    return: ['R2'],
  },
  ospf: {
    left: ['R1', 'interface GigabitEthernet0/0'],
    r1link: ['R1', 'interface GigabitEthernet0/1'],
    right: ['R2', 'interface GigabitEthernet0/0'],
    r2link: ['R2', 'interface GigabitEthernet0/1'],
    forward: ['R1', 'router ospf 1'],
    return: ['R2', 'router ospf 1'],
  },
  pat: {
    inside: ['R1', 'interface GigabitEthernet0/0'],
    outside: ['R1', 'interface GigabitEthernet0/1'],
    select: ['R1'],
    pat: ['R1'],
  },
  acl: {
    acl: ['R1'],
    aces: ['R1', 'ip access-list extended WEB'],
    attach: ['R1', 'interface GigabitEthernet0/0'],
  },
};

export const packetLabKind = (lab: BuildLabDefinition) => lab.id.replace('ccna-build-', '');
export const packetDevices = (lab: BuildLabDefinition) => [
  ...new Set(Object.values(labTargets[packetLabKind(lab)]).map(([device]) => device)),
];

function targets(lab: BuildLabDefinition, mode: BuildMode) {
  const entries = labTargets[packetLabKind(lab)];
  if (packetLabKind(lab) !== 'vlan' || mode === 'guided') return entries;
  return { ...entries, svi: ['SW2', 'interface Vlan30'] as Target };
}

const normalize = (line: string) =>
  line
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/\bgi(?=\d)/g, 'gigabitethernet')
    .replace(/\bfa(?=\d)/g, 'fastethernet')
    .replace(/\beq https\b/g, 'eq 443');

function readConfig(text: string) {
  const config = new Map<string, string[]>();
  const global: string[] = [];
  config.set('', global);
  let context: string[] | undefined;
  for (const raw of text.replace(/^\uFEFF/, '').split(/\r?\n/)) {
    const line = normalize(raw);
    if (!line || line.startsWith('!')) {
      if (line.startsWith('!')) context = undefined;
      continue;
    }
    if (/^\s/.test(raw) && context) {
      context.push(line);
    } else if (!/^\s/.test(raw)) {
      global.push(line);
      context = [];
      config.set(line, context);
    }
  }
  return config;
}

function matches(id: string, actual: string[], target: string) {
  const expected = target.split('\n').map(normalize);
  if (id === 'aces') {
    const ace = (line: string) => line.replace(/^\d+ /, '');
    const rules = actual.map(ace).filter((line) => /^(permit|deny) /.test(line));
    return rules.join('\n') === expected.map(ace).join('\n');
  }
  return expected.every((line) =>
    line === 'no shutdown' ? !actual.includes('shutdown') : actual.includes(line),
  );
}

export function packetChecks(
  lab: BuildLabDefinition,
  input: string[],
  mode?: BuildMode,
): LabCorrection {
  const devices = packetDevices(lab);
  if (input.length !== devices.length)
    return { error: 'Selecione uma exportação por dispositivo.' };
  const configs = new Map(devices.map((device, index) => [device, readConfig(input[index])]));
  if (
    devices.some(
      (device) =>
        !configs
          .get(device)
          ?.get('')
          ?.includes('hostname ' + device.toLowerCase()),
    )
  )
    return {
      error: 'Confira o hostname gravado em cada arquivo e se você exportou Running Config.',
    };
  const evaluate = (variant: BuildMode) => {
    const locations = targets(lab, variant);
    return lab.scenario(variant).steps.flatMap(({ fields }) =>
      fields.flatMap((entry) => {
        const location = locations[entry.id];
        if (!location) return [];
        const [device, context] = location;
        const actual = configs.get(device)?.get(normalize(context ?? ''));
        return [
          {
            text: entry.label,
            pass: Boolean(
              actual && entry.expected.some((expected) => matches(entry.id, actual, expected)),
            ),
          },
        ];
      }),
    );
  };
  if (mode) return { checks: evaluate(mode) };
  const guided = evaluate('guided');
  const challenge = evaluate('challenge');
  return {
    checks:
      challenge.filter((check) => check.pass).length > guided.filter((check) => check.pass).length
        ? challenge
        : guided,
  };
}

export function packetCommands(lab: BuildLabDefinition, mode: BuildMode) {
  const locations = targets(lab, mode);
  const fields = lab.scenario(mode).steps.flatMap(({ fields }) => fields);
  return packetDevices(lab).map((device) => {
    const lines = ['enable', 'configure terminal', `hostname ${device}`];
    if (device.startsWith('SW')) lines.push('vtp mode transparent');
    if (packetLabKind(lab) === 'vlan' && device === 'SW2') lines.push('ip routing');
    for (const entry of fields) {
      const location = locations[entry.id];
      if (location?.[0] !== device) continue;
      const context = location[1];
      if (context) lines.push(context);
      if (entry.id === 't1' || entry.id === 't2')
        lines.push('switchport trunk encapsulation dot1q');
      lines.push(...entry.expected[0].split('\n'));
      if (context || ['v1', 'v2', 'exclude', 'acl'].includes(entry.id)) lines.push('exit');
    }
    lines.push('end');
    return { device, text: lines.join('\n') };
  });
}
