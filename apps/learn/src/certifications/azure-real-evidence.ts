import { gradeBuild, type BuildLabDefinition, type BuildMode } from './build-lab-model';
import type { LabCorrection } from './lab-records';

export function azureChecks(
  lab: BuildLabDefinition,
  input: string,
  mode: BuildMode,
): LabCorrection {
  try {
    const data: unknown = JSON.parse(input.replace(/^\uFEFF/, ''));
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error();
    const envelope = data as Record<string, unknown>;
    const scenario = lab.scenario(mode);
    const fields = scenario.steps.flatMap(({ fields }) => fields);
    if (
      envelope.version !== 1 ||
      envelope.lab !== lab.id ||
      envelope.mode !== mode ||
      !envelope.values ||
      typeof envelope.values !== 'object' ||
      Array.isArray(envelope.values)
    )
      throw new Error();
    const values = envelope.values as Record<string, unknown>;
    if (
      Object.entries(values).length !== fields.length ||
      fields.some(
        ({ id }) =>
          !Object.hasOwn(values, id) ||
          typeof values[id] !== 'string' ||
          (values[id] as string).length > 240,
      )
    )
      throw new Error();
    // Storage names are globally unique. The collector ties each read to the same account.
    if (lab.id === 'az104-build-storage') {
      const account = fields.find(({ id }) => id === 'account')!;
      if (/^[a-z0-9]{3,24}$/.test(values.account as string))
        account.expected = [values.account as string];
    }
    const result = gradeBuild(scenario, values as Record<string, string>);
    return { checks: fields.map(({ id, label }) => ({ text: label, pass: result.results[id] })) };
  } catch {
    return {
      error: 'O JSON é incompatível com esta bancada ou modo. Gere novamente com o coletor Azure.',
    };
  }
}
