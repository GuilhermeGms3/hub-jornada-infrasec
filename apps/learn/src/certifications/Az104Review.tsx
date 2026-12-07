import { certificationHref, lessonIndex } from './catalog';
import type { CertificationProgress } from './types';

export function Az104Review({ progress }: { progress: CertificationProgress }) {
  const lastByLesson = new Map(
    progress.attempts
      .filter((attempt) => attempt.certificationId === 'az104')
      .map((attempt) => [attempt.lessonId, attempt]),
  );
  const missed = [...lastByLesson.values()].filter(
    (attempt) => attempt.answer !== lessonIndex.get(attempt.lessonId)?.correct,
  );
  return (
    <section className="available-unit" aria-label="Revisão AZ-104">
      <h2>Revisão por erros</h2>
      {missed.length ? (
        <ul>
          {missed.map((attempt) => (
            <li key={attempt.lessonId}>
              <a href={certificationHref('az104', attempt.week, attempt.lessonId)}>
                Semana {attempt.week} · {lessonIndex.get(attempt.lessonId)?.title}
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p>
          {lastByLesson.size
            ? 'Nenhum erro nas últimas respostas por aula.'
            : 'Responda aos exercícios da trilha para iniciar a revisão.'}
        </p>
      )}
    </section>
  );
}
