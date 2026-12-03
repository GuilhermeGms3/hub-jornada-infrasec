import { useEffect, useState } from 'react';
import type { LearningStore } from '../app/useLearning';
import { ccnaExamBank, selectCcnaExam } from './ccna-exam-bank';
import { certificationHref } from './catalog';
import {
  examItems,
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
  onChange: (answer: 'a' | 'b' | 'c') => void;
}) {
  return (
    <fieldset>
      <legend>{question.prompt}</legend>
      {options.map((option) => (
        <label key={option.id} className="option">
          <input
            type="radio"
            name={name}
            checked={value === option.id}
            onChange={() => onChange(option.id as 'a' | 'b' | 'c')}
          />
          <span>{option.text}</span>
        </label>
      ))}
    </fieldset>
  );
}

const duration = 30 * 60 * 1000;
function ExamSession({ store, onFinish }: { store: LearningStore; onFinish: () => void }) {
  const [order] = useState(() =>
    shuffled(selectCcnaExam(store.envelope.certifications?.ccnaPractice?.last?.itemIds)).map(
      (item) => ({ item, options: shuffled(item.exam.options) }),
    ),
  );
  const [deadline] = useState(() => Date.now() + duration);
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
        Questão {index + 1} de {order.length} · {Object.keys(answers).length} respondidas
      </p>
      {secs > 0 ? (
        <Choices
          question={item.exam}
          name={item.id}
          options={options}
          value={answers[item.id]}
          onChange={(answer) => {
            if (Date.now() < deadline) setAnswers({ ...answers, [item.id]: answer });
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

export function CcnaExam({ store }: { store: LearningStore }) {
  const [running, setRunning] = useState(false);
  const last = store.envelope.certifications?.ccnaPractice?.last;
  const answeredItems = examItems(last);
  const domains = [1, 2, 3, 4, 5];
  return (
    <section className="available-unit" aria-label="Simulado CCNA">
      <h2>Simulado autoral CCNA</h2>
      <p>
        20 questões em 30 minutos, com 5/5/4/4/2 por domínio. EtherChannel, HSRP/VRRP, NAT/PAT e ACL
        têm questões alternadas entre tentativas. A ordem dos itens e das alternativas varia. A
        tentativa é salva ao corrigir; sair durante a prova encerra a sessão em andamento.
      </p>
      {running ? (
        <ExamSession store={store} onFinish={() => setRunning(false)} />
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
                      {item.exam.options.find((option) => option.id === last.answers[item.id])
                        ?.text ?? 'em branco'}
                      .
                    </p>
                    <p>
                      <strong>Resposta esperada:</strong>{' '}
                      {item.exam.options.find((option) => option.id === item.exam.correct)?.text}.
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

export function CcnaReview({ store }: { store: LearningStore }) {
  const progress = store.envelope.certifications?.ccnaPractice ?? initialCcnaPractice();
  const [feedback, setFeedback] = useState<{ item: Item; correct: boolean }>();
  const item = nextCcnaReview(progress);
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
            {progress.pending.length} pendência(s). Objetivo {item.objective}. Resolva uma questão
            diferente daquela do simulado.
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
          {progress.last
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
