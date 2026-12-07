import { describe, expect, it } from 'vitest';
import { gradeBuild } from '../src/certifications/build-lab-model';
import {
  buildAttemptKey,
  buildAttemptKeys,
  buildLabsForWeek,
} from '../src/certifications/build-labs';
import {
  initialCertifications,
  recordBuildLab,
  validateCertifications,
} from '../src/certifications/model';

describe('bancadas de configuração', () => {
  const all = ['ccna', 'az104'].flatMap((cert) =>
    Array.from({ length: 12 }, (_, index) => buildLabsForWeek(cert, index + 1)).flat(),
  );

  it('todos os modos têm uma solução completa, verificações válidas e uma variante distinta', () => {
    expect(buildAttemptKeys.size).toBe(all.length * 2);
    for (const lab of all) {
      const guided = lab.scenario('guided');
      const challenge = lab.scenario('challenge');
      expect(challenge.topology).not.toBe(guided.topology);
      for (const scenario of [guided, challenge]) {
        const entries = scenario.steps.flatMap(({ fields }) => fields);
        const answers = Object.fromEntries(entries.map(({ id, expected }) => [id, expected[0]]));
        expect(Object.keys(answers)).toHaveLength(entries.length);
        expect(gradeBuild(scenario, {})).toMatchObject({ passed: false });
        expect(gradeBuild(scenario, answers)).toMatchObject({ passed: true });
        expect(gradeBuild(scenario, answers).checks.every(({ passed }) => passed)).toBe(true);
        for (const id of Object.keys(answers)) {
          const incomplete = gradeBuild(scenario, { ...answers, [id]: '' });
          expect(incomplete.passed).toBe(false);
          expect(incomplete.checks.some(({ passed, needs }) => !passed && needs.includes(id))).toBe(
            true,
          );
        }
      }
      const oldAnswers = Object.fromEntries(
        guided.steps.flatMap(({ fields }) => fields.map(({ id, expected }) => [id, expected[0]])),
      );
      expect(gradeBuild(challenge, oldAnswers).passed).toBe(false);
    }
  });

  it('configuração da ACL respeita ordem e valida a sintaxe aceita da bancada', () => {
    const scenario = buildLabsForWeek('ccna', 8)[0].scenario('guided');
    const entries = scenario.steps.flatMap(({ fields }) => fields);
    const answers = Object.fromEntries(entries.map(({ id, expected }) => [id, expected[0]]));
    const aces = entries.find(({ id }) => id === 'aces')!;
    expect(
      gradeBuild(scenario, { ...answers, aces: aces.expected[0].split('\n').reverse().join('\n') })
        .passed,
    ).toBe(false);
    expect(gradeBuild(scenario, { ...answers, aces: aces.expected[1] }).passed).toBe(true);
  });

  it('salva cada modo separadamente, ignora duplicatas e valida backups antigos', () => {
    const key = buildAttemptKey(all[0].id, 'challenge');
    const older = initialCertifications();
    expect(() => validateCertifications(older)).not.toThrow();
    const solved = recordBuildLab(older, key);
    expect(recordBuildLab(solved, key)).toBe(solved);
    expect(solved.buildLabsSolved).toEqual([key]);
    expect(() => validateCertifications(JSON.parse(JSON.stringify(solved)))).not.toThrow();
    expect(() => validateCertifications({ ...older, buildLabsSolved: [key, key] })).toThrow();
    expect(() => validateCertifications({ ...older, buildLabsSolved: ['arbitrary'] })).toThrow();
  });
});
