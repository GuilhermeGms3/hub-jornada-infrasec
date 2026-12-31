import { describe, expect, it } from 'vitest';
import {
  ccnaExamBank,
  ccnaDomainCounts,
  ccnaQuestionPool,
  selectCcnaExam,
} from '../src/certifications/ccna-exam-bank';
import {
  finishCcnaExam,
  examItems,
  initialCcnaPractice,
  nextCcnaReview,
  reviewCcnaAnswer,
  resolveCcnaLab,
} from '../src/certifications/ccna-practice-model';
import { ccnaFoundationBank } from '../src/certifications/ccna-foundation-bank';
import { initialCertifications, validateCertifications } from '../src/certifications/model';
import { labsForWeek } from '../src/certifications/network-labs';

it('preserva as duas tentativas e valida o conjunto próprio do simulado de fundamentos', () => {
  const at = '2026-12-31T18:00:00.000Z';
  const full = finishCcnaExam(initialCcnaPractice(), {}, at);
  const foundation = finishCcnaExam(full, {}, at, undefined, true);
  expect(foundation.last).toEqual(full.last);
  expect(examItems(foundation.foundationLast)).toEqual(ccnaFoundationBank);
  const original = { ...initialCertifications(), ccnaPractice: foundation };
  expect(() => validateCertifications(JSON.parse(JSON.stringify(original)))).not.toThrow();
  expect(() =>
    validateCertifications({
      ...original,
      ccnaPractice: {
        ...foundation,
        foundationLast: { ...foundation.foundationLast!, itemIds: ['v2-1'] },
      },
    }),
  ).toThrow();
});

describe('CCNA practice', () => {
  it('mapeia a proporção por domínio e dá uma variante diferente a cada questão', () => {
    expect(
      [1, 2, 3, 4, 5].map(
        (domain) => ccnaExamBank.filter((item) => item.objective.startsWith(domain + '.')).length,
      ),
    ).toEqual([5, 5, 4, 4, 2]);
    expect(
      new Set(ccnaQuestionPool.flatMap((item) => [item.exam.prompt, item.review.prompt])).size,
    ).toBe(ccnaQuestionPool.length * 2);
  });
  it('acerto na variante resolve só a pendência daquela questão', () => {
    const [first, second, ...rest] = ccnaExamBank;
    const answers = Object.fromEntries(rest.map((item) => [item.id, 'a' as const]));
    const pending = finishCcnaExam(initialCcnaPractice(), answers, '2026-12-03T00:00:00.000Z');
    expect(pending.pending).toEqual([first.id, second.id]);
    expect(nextCcnaReview(pending)?.id).toBe(first.id);
    const retry = reviewCcnaAnswer(pending, first.id, 'b');
    expect(nextCcnaReview(retry)?.id).toBe(second.id);
    expect(reviewCcnaAnswer(retry, first.id, 'a').pending).toEqual([second.id]);
  });
  it('aceita backup antigo e preserva prática atual sem aceitar IDs arbitrários', () => {
    const base = initialCertifications();
    const practice = resolveCcnaLab(initialCcnaPractice(), 'ospf-lan');
    expect(() => validateCertifications(base)).not.toThrow();
    expect(() =>
      validateCertifications(JSON.parse(JSON.stringify({ ...base, ccnaPractice: practice }))),
    ).not.toThrow();
    expect(() =>
      validateCertifications({ ...base, ccnaPractice: { ...practice, pending: ['x'] } }),
    ).toThrow();
  });
  it('as intervenções corretas mudam a evidência e cada probe existe', () => {
    for (const lab of [2, 3, 4, 5, 6, 7, 8].flatMap(labsForWeek))
      for (const scenario of lab.cases) {
        const healthy = {
          ...scenario.initial,
          [scenario.diagnosis]: lab.controls.find((control) => control.id === scenario.diagnosis)!
            .values[0],
        };
        expect(
          [...scenario.evidence, ...scenario.verify].every((id) =>
            lab.probes.some((probe) => probe.id === id),
          ),
        ).toBe(true);
        expect(
          scenario.verify.some((id) => {
            const probe = lab.probes.find((entry) => entry.id === id)!;
            return probe.run(healthy) !== probe.run(scenario.initial);
          }),
        ).toBe(true);
      }
  });
});

it('alterna as questões novas, corrige apenas as 20 sorteadas e preserva a tentativa anterior', () => {
  const initial = initialCcnaPractice();
  const first = selectCcnaExam([], () => 0);
  const second = selectCcnaExam(
    first.map((item) => item.id),
    () => 0,
  );
  const oldIds = new Set(ccnaExamBank.map((item) => item.id));
  for (const form of [first, second]) {
    expect(
      ccnaDomainCounts.map(
        (_, index) => form.filter((item) => item.objective.startsWith(index + 1 + '.')).length,
      ),
    ).toEqual(ccnaDomainCounts);
    expect(form.filter((item) => item.exam.selectionCount > 1).length).toBeGreaterThanOrEqual(5);
  }
  expect(second.filter((item) => first.some((prev) => prev.id === item.id))).toHaveLength(0);
  const at = '2026-12-03T00:00:00.000Z';
  const latest = finishCcnaExam(
    initial,
    {},
    at,
    first.map((item) => item.id),
  );
  expect(latest.pending).toHaveLength(20);
  expect(examItems(latest.last).map((item) => item.id)).toEqual(first.map((item) => item.id));
  expect(latest.pending.every((id) => first.some((item) => item.id === id))).toBe(true);
  const previous = finishCcnaExam(initial, { 'v2-8': 'a' }, at);
  expect(examItems(previous.last).every((item) => oldIds.has(item.id))).toBe(true);
  const next = finishCcnaExam(
    previous,
    {},
    at,
    second.map((item) => item.id),
  );
  expect(next.pending).toEqual(expect.arrayContaining(previous.pending));
  expect(() =>
    validateCertifications({ ...initialCertifications(), ccnaPractice: next }),
  ).not.toThrow();
  expect(() =>
    validateCertifications({
      ...initialCertifications(),
      ccnaPractice: { ...next, last: { ...next.last, itemIds: ['v2-1'] } },
    }),
  ).toThrow();
  const added = first.find((item) => item.exam.selectionCount > 1)!;
  expect(reviewCcnaAnswer(latest, added.id, added.review.correct).pending).not.toContain(added.id);
  const ids = first.map((item) => item.id);
  const full = finishCcnaExam(initial, { [added.id]: added.exam.correct }, at, ids);
  expect(full.pending).not.toContain(added.id);
  expect(() =>
    validateCertifications({ ...initialCertifications(), ccnaPractice: full }),
  ).not.toThrow();
  const partial = finishCcnaExam(initial, { [added.id]: added.exam.correct[0] }, at, ids);
  expect(partial.pending).toContain(added.id);
  expect(() =>
    validateCertifications({ ...initialCertifications(), ccnaPractice: partial }),
  ).not.toThrow();
});
