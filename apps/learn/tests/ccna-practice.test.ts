import { describe, expect, it } from 'vitest';
import { ccnaExamBank } from '../src/certifications/ccna-exam-bank';
import {
  finishCcnaExam,
  initialCcnaPractice,
  nextCcnaReview,
  reviewCcnaAnswer,
  resolveCcnaLab,
} from '../src/certifications/ccna-practice-model';
import { initialCertifications, validateCertifications } from '../src/certifications/model';
import { networkLabs } from '../src/certifications/network-labs';

describe('CCNA practice', () => {
  it('mapeia a proporção por domínio e dá uma variante diferente a cada questão', () => {
    expect(
      [1, 2, 3, 4, 5].map(
        (domain) => ccnaExamBank.filter((item) => item.objective.startsWith(domain + '.')).length,
      ),
    ).toEqual([5, 5, 4, 4, 2]);
    expect(
      new Set(ccnaExamBank.flatMap((item) => [item.exam.prompt, item.review.prompt])).size,
    ).toBe(40);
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
    for (const lab of Object.values(networkLabs))
      for (const scenario of lab!.cases) {
        const healthy = {
          ...scenario.initial,
          [scenario.diagnosis]: lab!.controls.find((control) => control.id === scenario.diagnosis)!
            .values[0],
        };
        expect(
          [...scenario.evidence, ...scenario.verify].every((id) =>
            lab!.probes.some((probe) => probe.id === id),
          ),
        ).toBe(true);
        expect(
          scenario.verify.some((id) => {
            const probe = lab!.probes.find((entry) => entry.id === id)!;
            return probe.run(healthy) !== probe.run(scenario.initial);
          }),
        ).toBe(true);
      }
  });
});
