import type { LabCorrection } from './lab-records';

export const nocMissionId = 'noc-route-blackhole-01';
export const nocMissionCriteria = [
  { pass: false, text: 'Linha de base com HTTP 200 nas três sondagens' },
  { pass: false, text: 'Rota de descarte observada e acesso da filial interrompido' },
  { pass: false, text: 'Roteador e serviço local da matriz responderam durante a falha' },
  { pass: false, text: 'Rota removida, conectividade recuperada e laboratório encerrado' },
];

const phases = ['baseline', 'incident', 'recovery'];
const probeNames = ['branch_to_hq', 'branch_to_router', 'hq_local'];

function record(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error('Objeto ausente');
  }
  return value as Record<string, unknown>;
}

function timestamp(value: unknown) {
  if (typeof value !== 'string' || !Number.isFinite(Date.parse(value))) {
    throw new Error('Horário inválido');
  }
  return Date.parse(value);
}

export function correctNocMission(input: string): LabCorrection {
  try {
    const file = record(JSON.parse(input));
    if (
      file.version !== 1 ||
      file.mission !== nocMissionId ||
      file.result !== 'passed' ||
      typeof file.run_id !== 'string' ||
      !/^[a-f0-9]{32}$/.test(file.run_id) ||
      !Array.isArray(file.observations) ||
      file.observations.length !== phases.length
    ) {
      return { error: 'Selecione o evidence.json de uma execução concluída da Missão NOC 01.' };
    }
    const samples: unknown[] = file.observations;
    const changes = [timestamp(file.change_at), timestamp(file.rollback_at)];
    let lastSample = 0;
    const observations = phases.map((phase, index) => {
      const observation = record(samples[index]);
      if (observation.phase !== phase || typeof observation.route !== 'string') {
        throw new Error('Etapa inválida');
      }
      const probes = record(observation.probes);
      const results = probeNames.map((name) => {
        const probe = record(probes[name]);
        const start = timestamp(probe.started_at);
        const end = timestamp(probe.at);
        if (
          start < Math.max(lastSample, changes[index - 1] ?? 0) ||
          end < start ||
          end > (changes[index] ?? Infinity) ||
          typeof probe.elapsed_ms !== 'number' ||
          !Number.isFinite(probe.elapsed_ms) ||
          probe.elapsed_ms < 0
        ) {
          throw new Error('Sondagem inválida');
        }
        lastSample = end;
        return probe;
      });
      return { route: observation.route, results };
    });
    const [baseline, incident, recovery] = observations;
    const ok = (probe: Record<string, unknown>) => probe.status === 200 && probe.error === null;
    const affected = incident.results[0];
    const passed = [
      baseline.route === '' && baseline.results.every(ok),
      /^blackhole 10\.231\.42\.3(?:\/32)?(?:\s|$)/.test(incident.route) &&
        affected.status === null &&
        typeof affected.error === 'string' &&
        affected.error.trim().length > 0,
      incident.results.slice(1).every(ok),
      recovery.route === '' && recovery.results.every(ok) && file.cleanup_ok === true,
    ];
    return {
      checks: nocMissionCriteria.map((criterion, index) => ({ ...criterion, pass: passed[index] })),
    };
  } catch {
    return {
      error: 'A evidência tem JSON inválido, sondagens ausentes ou horários inconsistentes.',
    };
  }
}
