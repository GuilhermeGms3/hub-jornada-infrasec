export type BuildMode = 'guided' | 'challenge';

export interface BuildField {
  id: string;
  label: string;
  instruction: string;
  expected: string[];
  kind: 'value' | 'commands' | 'ordered';
}

export interface BuildScenario {
  topology: string;
  steps: { title: string; fields: BuildField[] }[];
  checks: { name: string; needs: string[]; success: string; failure: string }[];
}

export interface BuildLabDefinition {
  id: string;
  week: number;
  title: string;
  scenario: (mode: BuildMode) => BuildScenario;
}

export function field(
  id: string,
  label: string,
  instruction: string,
  expected: string,
  kind: BuildField['kind'] = 'value',
  alternatives: string[] = [],
): BuildField {
  return { id, label, instruction, kind, expected: [expected, ...alternatives] };
}

function normalize(input: string, kind: BuildField['kind']) {
  const clean = (line: string) => line.trim().toLowerCase().replace(/\s+/g, ' ');
  if (kind === 'value') return clean(input);
  const lines = input
    .split(/\r?\n/)
    .map(clean)
    .filter((line) => line && !line.startsWith('!'));
  return (kind === 'commands' ? lines.sort() : lines).join('\n');
}

export function gradeBuild(scenario: BuildScenario, answers: Record<string, string>) {
  const fields = scenario.steps.flatMap((step) => step.fields);
  const results = Object.fromEntries(
    fields.map((entry) => [
      entry.id,
      entry.expected.some(
        (answer) =>
          normalize(answers[entry.id] ?? '', entry.kind) === normalize(answer, entry.kind),
      ),
    ]),
  );
  return {
    results,
    checks: scenario.checks.map((check) => ({
      ...check,
      passed: check.needs.every((id) => results[id] === true),
    })),
    passed: fields.every((entry) => results[entry.id]),
  };
}
