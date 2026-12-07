import { useState } from 'react';
import type { LearningStore } from '../app/useLearning';
import { Options } from '../components/Exercise';
import { az104CheckpointLessons } from './az104-checkpoint';
import { certificationHref } from './catalog';
import { submitComprehension } from './model';

export function Az104Checkpoint({ store }: { store: LearningStore }) {
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [active, setActive] = useState(false);
  const [error, setError] = useState('');
  const latest = new Map(
    store.envelope.certifications?.attempts
      .filter((item) => item.certificationId === 'az104' && item.week === 12)
      .map((item) => [item.lessonId, item.answer]),
  );
  const result = az104CheckpointLessons.filter((item) => latest.has(item.id));
  const correct = result.filter((item) => latest.get(item.id) === item.question.correct).length;

  function finish() {
    const at = new Date().toISOString();
    const submissions = az104CheckpointLessons.map(({ id }) => ({
      id,
      attemptId: crypto.randomUUID(),
    }));
    try {
      store.updateCertifications((current) =>
        submissions.reduce(
          (progress, { id, attemptId }) =>
            submitComprehension(progress, id, draft[id], attemptId, at),
          current,
        ),
      );
      setActive(false);
      setDraft({});
      setError('');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível corrigir a avaliação.');
    }
  }

  return (
    <section className="available-unit" aria-label="Avaliação AZ-104">
      <h2>Avaliação dos cinco domínios</h2>
      <p>
        Dez casos autorais. Responda a todos para receber a correção por questão e registrar os
        pontos de revisão.
      </p>
      {active ? (
        <>
          {az104CheckpointLessons.map(({ id, question }) => (
            <Options
              key={id}
              questionId={id}
              question={question}
              value={draft[id] ?? ''}
              onChange={(answer) => setDraft((current) => ({ ...current, [id]: answer }))}
            />
          ))}
          <p aria-live="polite">
            {Object.keys(draft).length}/{az104CheckpointLessons.length} respondidas
          </p>
          <button
            disabled={Object.keys(draft).length !== az104CheckpointLessons.length}
            onClick={finish}
          >
            Corrigir avaliação
          </button>
          {error && <p role="alert">{error}</p>}
        </>
      ) : (
        <>
          {result.length > 0 && (
            <>
              <p role="status">
                {correct}/{result.length} acertos nas últimas respostas.
                {store.locked && ' Sessão sem gravação local.'}
              </p>
              <details>
                <summary>Ver correção da avaliação</summary>
                <ul>
                  {result.map(({ id, question, title }) => (
                    <li key={id}>
                      <strong>
                        {title} · {latest.get(id) === question.correct ? 'Correto' : 'Revisar'}
                      </strong>
                      <p>{question.prompt}</p>
                      <p>
                        {
                          question.options.find((option) => option.id === question.correct)
                            ?.explanation
                        }
                      </p>
                      <a href={certificationHref('az104', 12, id)}>Abrir caso e alternativas</a>
                    </li>
                  ))}
                </ul>
              </details>
            </>
          )}
          <button onClick={() => setActive(true)}>
            {result.length ? 'Refazer avaliação' : 'Iniciar avaliação'}
          </button>
        </>
      )}
    </section>
  );
}
