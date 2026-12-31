import { ccnaDomainCounts, ccnaExamBank, ccnaQuestionPool } from './ccna-exam-bank';
import { ccnaFoundationBank } from './ccna-foundation-bank';
import { labsForWeek } from './network-labs';

export type ExamAnswers = Record<string, string>;
type ExamAttempt = { at: string; answers: ExamAnswers; itemIds?: string[] };
export type CcnaPracticeProgress = {
  version: 1;
  last?: ExamAttempt;
  foundationLast?: ExamAttempt;
  pending: string[];
  solvedLabs: string[];
};

const allItems = [...ccnaQuestionPool, ...ccnaFoundationBank];
const items = new Map(allItems.map((item) => [item.id, item]));
const foundationIds = new Set(ccnaFoundationBank.map((item) => item.id));
const caseIds = Array.from({ length: 12 }, (_, i) => labsForWeek(i + 1)).flatMap((labs) =>
  labs.flatMap((lab) => lab.cases.map((c) => c.id)),
);
export const initialCcnaPractice = (): CcnaPracticeProgress => ({
  version: 1,
  pending: [],
  solvedLabs: [],
});

export function examItems(attempt?: ExamAttempt) {
  return attempt?.itemIds ? attempt.itemIds.map((id) => items.get(id)!) : ccnaExamBank;
}

export function finishCcnaExam(
  progress: CcnaPracticeProgress,
  answers: ExamAnswers,
  at: string,
  itemIds?: string[],
  foundation = false,
): CcnaPracticeProgress {
  const ids = foundation ? ccnaFoundationBank.map((item) => item.id) : itemIds;
  const selectedIds = new Set(ids ?? ccnaExamBank.map((item) => item.id));
  const missed = allItems
    .filter((item) => selectedIds.has(item.id) && answers[item.id] !== item.exam.correct)
    .map((item) => item.id);
  // A new exam can add review work. An open review requires a separate correct variant.
  return {
    ...progress,
    [foundation ? 'foundationLast' : 'last']: {
      at,
      answers: Object.fromEntries(Object.entries(answers).filter(([id]) => selectedIds.has(id))),
      ...(ids ? { itemIds: [...ids] } : {}),
    },
    pending: [...new Set([...progress.pending, ...missed])],
  };
}

export function ccnaReviewQueue(progress: CcnaPracticeProgress, foundation = false) {
  return progress.pending.filter((id) => foundationIds.has(id) === foundation);
}

export function nextCcnaReview(progress: CcnaPracticeProgress, foundation = false) {
  const queued = ccnaReviewQueue(progress, foundation).map((id) => items.get(id)!);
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
function validExamItemIds(value: unknown, foundation: boolean): value is string[] {
  if (foundation)
    return (
      idList(value, (id) => foundationIds.has(id), foundationIds.size) &&
      Array.isArray(value) &&
      value.length === foundationIds.size
    );
  if (
    !Array.isArray(value) ||
    value.length !== ccnaExamBank.length ||
    !idList(value, (id) => items.has(id) && !foundationIds.has(id), ccnaExamBank.length)
  )
    return false;
  return ccnaDomainCounts.every(
    (count, index) =>
      value.filter((id) => items.get(id)!.objective.startsWith(index + 1 + '.')).length === count,
  );
}

function validAnswer(id: string, answer: unknown) {
  const question = items.get(id)?.exam;
  if (
    !question ||
    typeof answer !== 'string' ||
    answer.length === 0 ||
    answer.length > question.selectionCount
  )
    return false;
  const selected = [...answer];
  return (
    selected.sort().join('') === answer &&
    new Set(selected).size === selected.length &&
    selected.every((option) => question.options.some((entry) => entry.id === option))
  );
}

function validAttempt(last: unknown, foundation: boolean) {
  if (last === undefined) return true;
  if (
    !isObject(last) ||
    Object.keys(last).some((key) => key !== 'at' && key !== 'answers' && key !== 'itemIds') ||
    typeof last.at !== 'string' ||
    last.at.length > 32 ||
    !Number.isFinite(Date.parse(last.at)) ||
    ((foundation || last.itemIds !== undefined) && !validExamItemIds(last.itemIds, foundation)) ||
    !isObject(last.answers)
  )
    return false;
  const allowed = new Set(
    Array.isArray(last.itemIds) ? last.itemIds : ccnaExamBank.map((item) => item.id),
  );
  return Object.entries(last.answers).every(
    ([id, answer]) => allowed.has(id) && validAnswer(id, answer),
  );
}

export function validateCcnaPractice(value: unknown) {
  const invalid = () => {
    throw new Error('Progresso da prática CCNA incompatível.');
  };
  if (
    !isObject(value) ||
    value.version !== 1 ||
    Object.keys(value).some(
      (key) => !['version', 'last', 'foundationLast', 'pending', 'solvedLabs'].includes(key),
    ) ||
    !idList(value.pending, (id) => items.has(id), items.size) ||
    !idList(value.solvedLabs, (id) => caseIds.includes(id), caseIds.length) ||
    !validAttempt(value.last, false) ||
    !validAttempt(value.foundationLast, true)
  )
    return invalid();
}
