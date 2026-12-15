import { validateCcnaPractice } from './ccna-practice-model';
import { az104LabIds } from './az104-labs';
import { buildAttemptKeys } from './build-labs';
import { labCheckCount, labIds, type LabId, type LabResult } from './lab-records';
import type { CertificationProgress } from './types';
import { certificationById, certificationRoute, lessonIndex } from './catalog';

export const initialCertifications = (): CertificationProgress => ({
  version: 1,
  route: 'certificacao/ccna',
  read: [],
  notes: {},
  attempts: [],
});
export function noteKey(certificationId: string, week: number) {
  const cert = certificationById.get(certificationId);
  if (!cert?.weeks.some((w) => w.number === week)) throw new Error('Semana desconhecida.');
  return `${certificationId}:${week}`;
}
export function recordReading(
  p: CertificationProgress,
  lessonId: string,
  read: boolean,
): CertificationProgress {
  if (!lessonIndex.has(lessonId)) throw new Error('Aula desconhecida.');
  return {
    ...p,
    read: read ? [...new Set([...p.read, lessonId])] : p.read.filter((id) => id !== lessonId),
  };
}
export function saveNote(
  p: CertificationProgress,
  key: string,
  text: string,
): CertificationProgress {
  const [id, week, extra] = key.split(':');
  if (extra || noteKey(id, Number(week)) !== key || text.length > 8192)
    throw new Error('Anotação inválida.');
  return { ...p, notes: { ...p.notes, [key]: text } };
}
export function submitComprehension(
  p: CertificationProgress,
  lessonId: string,
  answer: string,
  id: string,
  at = new Date().toISOString(),
): CertificationProgress {
  const lesson = lessonIndex.get(lessonId);
  const context = certificationRoute(p.route);
  if (
    !lesson?.options.includes(answer) ||
    !context?.week?.lessons.includes(lessonId) ||
    !id ||
    id.length > 128 ||
    !Number.isFinite(Date.parse(at))
  )
    throw new Error('Resposta inválida.');
  const existing = p.attempts.find((a) => a.id === id);
  if (existing) {
    if (existing.lessonId !== lessonId || existing.answer !== answer)
      throw new Error('Identificador já utilizado.');
    return p;
  }
  if (p.attempts.length >= 10000)
    throw new Error('Limite de respostas atingido. Exporte uma cópia para preservar o histórico.');
  return {
    ...p,
    attempts: [
      ...p.attempts,
      {
        id,
        certificationId: context.certification.id,
        week: context.week.number,
        lessonId,
        lessonVersion: lesson.version,
        answer,
        at,
        mode: 'comprehension',
      },
    ],
  };
}
export function saveLabResult(
  progress: CertificationProgress,
  id: LabId,
  passed: boolean[],
  at = new Date().toISOString(),
): CertificationProgress {
  if (!labIds.includes(id)) throw new Error('Laboratório desconhecido.');
  const result: LabResult = { version: 1, at, passed };
  validateLabResult(result, labCheckCount(id));
  return { ...progress, labs: { ...progress.labs, [id]: result } };
}

export function resolveAz104Lab(
  progress: CertificationProgress,
  id: string,
): CertificationProgress {
  if (!az104LabIds.has(id) || progress.az104Solved?.includes(id)) return progress;
  return { ...progress, az104Solved: [...(progress.az104Solved ?? []), id] };
}

export function recordBuildLab(
  progress: CertificationProgress,
  key: string,
): CertificationProgress {
  if (!buildAttemptKeys.has(key) || progress.buildLabsSolved?.includes(key)) return progress;
  return { ...progress, buildLabsSolved: [...(progress.buildLabsSolved ?? []), key] };
}

function validateLabResult(value: unknown, expectedChecks: number) {
  const result = value as Partial<LabResult> | null;
  if (
    !result ||
    typeof result !== 'object' ||
    Array.isArray(result) ||
    Object.keys(result).some((key) => !['version', 'at', 'passed'].includes(key)) ||
    result.version !== 1 ||
    typeof result.at !== 'string' ||
    result.at.length > 32 ||
    !Number.isFinite(Date.parse(result.at)) ||
    !Array.isArray(result.passed) ||
    result.passed.length !== expectedChecks ||
    result.passed.some((pass) => typeof pass !== 'boolean')
  ) {
    throw new Error('Correção de laboratório incompatível.');
  }
}

export function validateCertifications(value: unknown): asserts value is CertificationProgress {
  function object(v: unknown, keys: string[]): asserts v is Record<string, unknown> {
    if (
      !v ||
      typeof v !== 'object' ||
      Array.isArray(v) ||
      Object.keys(v).some((k) => !keys.includes(k))
    )
      throw new Error('Dados de certificações incompatíveis.');
  }
  function text(v: unknown, max: number): asserts v is string {
    if (typeof v !== 'string' || v.length > max)
      throw new Error('Texto inválido nas certificações.');
  }
  object(value, [
    'version',
    'route',
    'read',
    'notes',
    'attempts',
    'labs',
    'ccnaPractice',
    'az104Solved',
    'buildLabsSolved',
  ]);
  if (value.version !== 1 || typeof value.route !== 'string' || !certificationRoute(value.route))
    throw new Error('Roteiro ou versão de certificações desconhecido.');
  if (
    !Array.isArray(value.read) ||
    value.read.length > lessonIndex.size ||
    new Set(value.read).size !== value.read.length ||
    value.read.some((id) => typeof id !== 'string' || !lessonIndex.has(id))
  )
    throw new Error('Leituras de certificações inválidas.');
  if (value.ccnaPractice !== undefined) validateCcnaPractice(value.ccnaPractice);
  const solved = value.az104Solved;
  if (
    solved !== undefined &&
    (!Array.isArray(solved) ||
      solved.length > az104LabIds.size ||
      new Set(solved).size !== solved.length ||
      solved.some((id) => typeof id !== 'string' || !az104LabIds.has(id)))
  )
    throw new Error('Progresso das bancadas AZ-104 incompatível.');
  if (value.labs !== undefined) {
    // Backups from the retired mission can still contain its last correction.
    const retiredMission = 'noc-route-blackhole-01';
    object(value.labs, [...labIds, retiredMission]);
    for (const id of labIds) {
      if (Object.hasOwn(value.labs, id)) validateLabResult(value.labs[id], labCheckCount(id));
    }
    if (Object.hasOwn(value.labs, retiredMission)) validateLabResult(value.labs[retiredMission], 4);
  }
  const builds = value.buildLabsSolved;
  if (
    builds !== undefined &&
    (!Array.isArray(builds) ||
      builds.length > buildAttemptKeys.size ||
      new Set(builds).size !== builds.length ||
      builds.some((key) => typeof key !== 'string' || !buildAttemptKeys.has(key)))
  )
    throw new Error('Progresso das bancadas de configuração incompatível.');
  const keys = [...certificationById.values()].flatMap((c) =>
    c.weeks.map((w) => noteKey(c.id, w.number)),
  );
  object(value.notes, keys);
  Object.values(value.notes).forEach((v) => text(v, 8192));
  if (!Array.isArray(value.attempts) || value.attempts.length > 10000)
    throw new Error('Histórico de certificações inválido.');
  const ids = new Set<string>();
  for (const a of value.attempts) {
    object(a, [
      'id',
      'certificationId',
      'week',
      'lessonId',
      'lessonVersion',
      'answer',
      'at',
      'mode',
    ]);
    text(a.id, 128);
    text(a.lessonId, 128);
    text(a.certificationId, 128);
    text(a.lessonVersion, 32);
    text(a.answer, 32);
    text(a.at, 128);
    const lesson = lessonIndex.get(a.lessonId);
    if (
      !a.id ||
      ids.has(a.id) ||
      !lesson ||
      !Number.isInteger(a.week) ||
      !certificationById
        .get(a.certificationId)
        ?.weeks.some((w) => w.number === a.week && w.lessons.includes(a.lessonId as string)) ||
      a.lessonVersion !== lesson.version ||
      !lesson.options.includes(a.answer) ||
      !Number.isFinite(Date.parse(a.at)) ||
      a.mode !== 'comprehension'
    )
      throw new Error('Resposta de certificações incompatível.');
    ids.add(a.id);
  }
}
