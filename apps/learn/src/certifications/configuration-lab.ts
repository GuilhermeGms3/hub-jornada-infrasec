import { caseFor, pair, type NetworkLab } from './network-lab-authoring';

export interface ConfigurationCase {
  id: string;
  title: string;
  symptom: string;
  setting: string;
  initial: string;
  target: string;
  before: string;
  after: string;
  explanation: string;
  cliContext?: string;
}

export function configurationLab(
  title: string,
  topology: string,
  entries: ConfigurationCase[],
): NetworkLab {
  const controls = entries.map((c) => pair(c.id, c.setting, c.target, c.initial));
  const probes = [
    {
      id: 'config',
      label: 'Inspecionar configuração',
      run: (state: Record<string, string>) =>
        entries.map((c) => c.setting + ' · ' + state[c.id]).join('\n'),
    },
    {
      id: 'test',
      label: 'Executar testes da topologia',
      run: (state: Record<string, string>) =>
        entries
          .map((c) => c.title + ' · ' + (state[c.id] === c.target ? c.after : c.before))
          .join('\n'),
    },
  ];
  return {
    title,
    topology,
    controls,
    probes,
    cases: entries.map((c) => ({
      ...caseFor(
        controls,
        c.id,
        c.title,
        c.symptom,
        c.id,
        ['config', 'test'],
        ['config', 'test'],
        c.explanation,
      ),
      ...(c.cliContext ? { command: { context: c.cliContext, expected: c.target } } : {}),
    })),
  };
}
