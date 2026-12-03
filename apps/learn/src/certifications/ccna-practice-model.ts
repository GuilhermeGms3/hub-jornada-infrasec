import { ccnaExamBank } from './ccna-exam-bank';
import { networkLabs } from './network-labs';

type Answer = 'a' | 'b' | 'c';
export type ExamAnswers = Record<string, Answer>;
export type CcnaPracticeProgress = {
  version: 1;
  last?: { at: string; answers: ExamAnswers };
  pending: string[];
  solvedLabs: string[];
};

const items = new Map(ccnaExamBank.map((item) => [item.id, item]));
const caseIds = Object.values(networkLabs).flatMap((lab) => lab?.cases.map((c) => c.id) ?? []);
export const initialCcnaPractice = (): CcnaPracticeProgress => ({
  version: 1,
  pending: [],
  solvedLabs: [],
});

export function finishCcnaExam(
  progress: CcnaPracticeProgress,
  answers: ExamAnswers,
  at: string,
): CcnaPracticeProgress {
  const missed = ccnaExamBank
    .filter((item) => answers[item.id] !== item.exam.correct)
    .map((item) => item.id);
  // A new exam can add review work. An open review requires a separate correct variant.
  return {
    ...progress,
    last: { at, answers: { ...answers } },
    pending: [...new Set([...progress.pending, ...missed])],
  };
}

export function nextCcnaReview(progress: CcnaPracticeProgress) {
  const queued = progress.pending.map((id) => items.get(id)!);
  const byObjective = new Map<string, number>();
  for (const item of queued)
    byObjective.set(item.objective, (byObjective.get(item.objective) ?? 0) + 1);
  return queued.sort(
    (a, b) => (byObjective.get(b.objective) ?? 0) - (byObjective.get(a.objective) ?? 0),
  )[0];
}

export function reviewCcnaAnswer(
  progress: CcnaPracticeProgress,
  id: string,
  answer: string,
): CcnaPracticeProgress {
  if (!progress.pending.includes(id)) return progress;
  const remaining = progress.pending.filter((item) => item !== id);
  return {
    ...progress,
    pending: answer === items.get(id)?.review.correct ? remaining : [...remaining, id],
  };
}

export function resolveCcnaLab(progress: CcnaPracticeProgress, id: string): CcnaPracticeProgress {
  return !caseIds.includes(id) || progress.solvedLabs.includes(id)
    ? progress
    : { ...progress, solvedLabs: [...progress.solvedLabs, id] };
}

function isObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}
function idList(value: unknown, known: (id: string) => boolean, max: number) {
  return (
    Array.isArray(value) &&
    value.length <= max &&
    new Set(value).size === value.length &&
    value.every((id) => typeof id === 'string' && known(id))
  );
}
export function validateCcnaPractice(value: unknown) {
  const invalid = () => {
    throw new Error('Progresso da prática CCNA incompatível.');
  };
  if (
    !isObject(value) ||
    value.version !== 1 ||
    Object.keys(value).some((key) => !['version', 'last', 'pending', 'solvedLabs'].includes(key)) ||
    !idList(value.pending, (id) => items.has(id), items.size) ||
    !idList(value.solvedLabs, (id) => caseIds.includes(id), caseIds.length)
  )
    return invalid();
  const last = value.last;
  if (
    last !== undefined &&
    (!isObject(last) ||
      Object.keys(last).some((key) => key !== 'at' && key !== 'answers') ||
      typeof last.at !== 'string' ||
      last.at.length > 32 ||
      !Number.isFinite(Date.parse(last.at)) ||
      !isObject(last.answers) ||
      Object.entries(last.answers).some(
        ([id, answer]) =>
          !items.has(id) || !['a', 'b', 'c'].includes(String(answer)) || typeof answer !== 'string',
      ))
  )
    return invalid();
}
