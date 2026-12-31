import { useEffect, useState } from 'react';
import type { LearningStore } from '../app/useLearning';
import { ccnaExamBank, selectCcnaExam } from './ccna-exam-bank';
import { ccnaFoundationBank } from './ccna-foundation-bank';
import { certificationHref } from './catalog';
import {
  examItems,
  ccnaReviewQueue,
  finishCcnaExam,
  initialCcnaPractice,
  nextCcnaReview,
  reviewCcnaAnswer,
  type ExamAnswers,
} from './ccna-practice-model';

type Item = (typeof ccnaExamBank)[number];
type Question = Item['exam'];

function shuffled<T>(items: readonly T[]) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function Choices({
  question,
  name,
  options,
  value,
  onChange,
}: {
  question: Question;
  name: string;
  options: Question['options'];
  value?: string;
  onChange: (answer: string) => void;
}) {
  const multi = question.selectionCount > 1;
  const selected = value ?? '';
  return (
    <fieldset>
      <legend>{question.prompt}</legend>
      {multi && (
        <p>
          Selecione {question.selectionCount} opções · {selected.length} marcada(s)
        </p>
      )}
      {options.map((option) => (
        <label key={option.id} className="option">
          <input
            type={multi ? 'checkbox' : 'radio'}
            name={name}
            checked={selected.includes(option.id)}
            disabled={
              multi && selected.length >= question.selectionCount && !selected.includes(option.id)
            }
            onChange={() =>
              onChange(
                !multi
                  ? option.id
                  : selected.includes(option.id)
                    ? selected.replace(option.id, '')
                    : [...selected, option.id].sort().join(''),
              )
            }
          />
          <span>{option.text}</span>
        </label>
      ))}
    </fieldset>
  );
}

function ExamSession({
  store,
  foundation,
  onFinish,
}: {
  store: LearningStore;
  foundation: boolean;
  onFinish: () => void;
}) {
  const [order] = useState(() =>
    shuffled(
      foundation
        ? ccnaFoundationBank
        : selectCcnaExam(store.envelope.certifications?.ccnaPractice?.last?.itemIds),
    ).map((item) => ({ item, options: shuffled(item.exam.options) })),
  );
  const [deadline] = useState(() => Date.now() + (foundation ? 15 : 30) * 60 * 1000);
  const [now, setNow] = useState(Date.now);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<ExamAnswers>({});
  const { item, options } = order[index];
  const secs = Math.ceil(Math.max(0, deadline - now) / 1000);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(timer);
  }, []);
  function finish() {
    if (Date.now() >= deadline || window.confirm('Encerrar e corrigir o simulado agora?')) {
      store.updateCertifications((p) => ({
        ...p,
        ccnaPractice: finishCcnaExam(
          p.ccnaPractice ?? initialCcnaPractice(),
          answers,
          new Date().toISOString(),
          order.map(({ item }) => item.id),
          foundation,
        ),
      }));
      onFinish();
    }
  }
  return (
    <>
      <p role="timer">
        Tempo restante {Math.floor(secs / 60)}:{String(secs % 60).padStart(2, '0')}
      </p>
      <p aria-live="polite">
        Questão {index + 1} de {order.length} ·{' '}
        {order.filter(({ item }) => answers[item.id]?.length === item.exam.selectionCount).length}{' '}
        respondidas
      </p>
      {secs > 0 ? (
        <Choices
          question={item.exam}
          name={item.id}
          options={options}
          value={answers[item.id]}
          onChange={(answer) => {
            if (Date.now() >= deadline) return;
            const next = { ...answers };
            if (answer) next[item.id] = answer;
            else delete next[item.id];
            setAnswers(next);
          }}
        />
      ) : (
        <p role="status">Tempo encerrado. Confira o resultado para salvar a tentativa.</p>
      )}
      <div className="actions">
        <button disabled={index === 0 || secs === 0} onClick={() => setIndex(index - 1)}>
          Anterior
        </button>
        <button
          disabled={index === order.length - 1 || secs === 0}
          onClick={() => setIndex(index + 1)}
        >
          Próxima
        </button>
        <button onClick={finish}>Encerrar e corrigir</button>
      </div>
    </>
  );
}

export function CcnaExam({
  store,
  foundation = false,
}: {
  store: LearningStore;
  foundation?: boolean;
}) {
  const [running, setRunning] = useState(false);
  const progress = store.envelope.certifications?.ccnaPractice;
  const last = foundation ? progress?.foundationLast : progress?.last;
  const answeredItems = examItems(last);
  const domains = [1, 2, 3, 4, 5];
  return (
    <section className="available-unit" aria-label="Simulado CCNA">
      <h2>{foundation ? 'Simulado de fundamentos CCNA' : 'Simulado autoral CCNA'}</h2>
      {foundation ? (
        <p>
          Dez questões inéditas em 15 minutos sobre as semanas 1 e 2. O resultado é salvo quando
          você encerra e corrige. Erros e respostas em branco entram na revisão com outros cenários.
        </p>
      ) : (
        <p>
          20 questões em 30 minutos, com 5/5/4/4/2 por domínio. Cada domínio inclui múltipla
          seleção, corrigida pelo conjunto completo de opções. O sorteio prioriza questões
          diferentes da última tentativa. A tentativa é salva ao corrigir; sair durante a prova
          encerra a sessão em andamento.
        </p>
      )}
      {running ? (
        <ExamSession store={store} foundation={foundation} onFinish={() => setRunning(false)} />
      ) : (
        <>
          <button onClick={() => setRunning(true)}>
            {last ? 'Refazer simulado' : 'Iniciar simulado'}
          </button>
          {last && (
            <section aria-label="Último resultado">
              <h3>Último resultado</h3>
              <p>
                {answeredItems.filter((item) => last.answers[item.id] === item.exam.correct).length}
                /{answeredItems.length} acertos · {new Date(last.at).toLocaleString('pt-BR')}
                {store.locked ? ' · sessão sem gravação local' : ''}
              </p>
              {!foundation && (
                <ul>
                  {domains.map((domain) => {
                    const domainItems = answeredItems.filter((item) =>
                      item.objective.startsWith(domain + '.'),
                    );
                    return (
                      <li key={domain}>
                        Domínio {domain} ·{' '}
                        {
                          domainItems.filter((item) => last.answers[item.id] === item.exam.correct)
                            .length
                        }
                        /{domainItems.length}
                      </li>
                    );
                  })}
                </ul>
              )}
              <details>
                <summary>Ver correção das questões</summary>
                {answeredItems.map((item) => (
                  <section key={item.id}>
                    <h4>
                      {item.objective} · {item.exam.prompt}
                    </h4>
                    <p>
                      {last.answers[item.id] === item.exam.correct
                        ? 'Correto'
                        : last.answers[item.id]
                          ? 'Incorreto'
                          : 'Em branco'}{' '}
                      · sua resposta:{' '}
                      {item.exam.options
                        .filter((option) => last.answers[item.id]?.includes(option.id))
                        .map((option) => option.text)
                        .join(' · ') || 'em branco'}
                      .
                    </p>
                    <p>
                      <strong>Resposta esperada:</strong>{' '}
                      {item.exam.options
                        .filter((option) => item.exam.correct.includes(option.id))
                        .map((option) => option.text)
                        .join(' · ')}
                      .
                    </p>
                    <p>{item.exam.explanation}</p>
                    <a href={certificationHref('ccna', item.week)}>
                      Reestudar a semana {item.week}
                    </a>
                  </section>
                ))}
              </details>
            </section>
          )}
        </>
      )}
    </section>
  );
}

export function CcnaReview({
  store,
  foundation = false,
}: {
  store: LearningStore;
  foundation?: boolean;
}) {
  const progress = store.envelope.certifications?.ccnaPractice ?? initialCcnaPractice();
  const [feedback, setFeedback] = useState<{ item: Item; correct: boolean }>();
  const item = nextCcnaReview(progress, foundation);
  return (
    <section className="available-unit" aria-label="Revisão pelos erros">
      <h2>Revisão pelos erros</h2>
      {feedback ? (
        <>
          <p role="status">
            {feedback.correct
              ? 'Correto. Esta pendência foi concluída.'
              : 'Revise este ponto. A pendência continua na fila.'}{' '}
            {feedback.item.review.explanation}
          </p>
          <a href={certificationHref('ccna', feedback.item.week)}>
            Estudar a semana {feedback.item.week}
          </a>{' '}
          <button onClick={() => setFeedback(undefined)}>Continuar revisão</button>
        </>
      ) : item ? (
        <>
          <p>
            {ccnaReviewQueue(progress, foundation).length} pendência(s). Objetivo {item.objective}.
            Resolva uma questão diferente daquela do simulado.
          </p>
          <ReviewItem
            key={item.id}
            item={item}
            onAnswer={(answer) => {
              const correct = answer === item.review.correct;
              store.updateCertifications((p) => ({
                ...p,
                ccnaPractice: reviewCcnaAnswer(
                  p.ccnaPractice ?? initialCcnaPractice(),
                  item.id,
                  answer,
                ),
              }));
              setFeedback({ item, correct });
            }}
          />
        </>
      ) : (
        <p>
          {(foundation ? progress.foundationLast : progress.last)
            ? 'Sem pendências nesta fila. Você pode refazer o simulado.'
            : 'Conclua um simulado para receber revisão a partir dos erros e das questões em branco.'}
        </p>
      )}
    </section>
  );
}

function ReviewItem({ item, onAnswer }: { item: Item; onAnswer: (answer: string) => void }) {
  const [answer, setAnswer] = useState('');
  const [options] = useState(() => shuffled(item.review.options));
  return (
    <>
      <Choices
        question={item.review}
        name={'review-' + item.id}
        options={options}
        value={answer}
        onChange={setAnswer}
      />
      <button disabled={!answer} onClick={() => onAnswer(answer)}>
        Corrigir revisão
      </button>
    </>
  );
}
