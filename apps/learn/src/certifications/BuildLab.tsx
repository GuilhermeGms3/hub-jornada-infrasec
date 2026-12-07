import { useState } from 'react';
import type { LearningStore } from '../app/useLearning';
import { buildAttemptKey } from './build-labs';
import { gradeBuild, type BuildLabDefinition, type BuildMode } from './build-lab-model';
import { recordBuildLab } from './model';
import { RealBuildPractice } from './RealBuildPractice';

export function BuildLab({ lab, store }: { lab: BuildLabDefinition; store: LearningStore }) {
  const [mode, setMode] = useState<BuildMode>('guided');
  const [run, setRun] = useState(0);
  const solved = store.envelope.certifications?.buildLabsSolved ?? [];
  return (
    <section className="available-unit build-lab" aria-label={lab.title}>
      <h2>Configuração do zero · {lab.title}</h2>
      <p>
        Monte a configuração no navegador. Os testes simulados conferem os requisitos do cenário.
      </p>
      <div className="actions">
        <label>
          Modo da bancada
          <select
            value={mode}
            onChange={(event) =>
              setMode(event.target.value === 'challenge' ? 'challenge' : 'guided')
            }
          >
            <option value="guided">Passo a passo</option>
            <option value="challenge">Desafio sem dicas · novos parâmetros</option>
          </select>
        </label>
        <button type="button" onClick={() => setRun((current) => current + 1)}>
          Reiniciar configuração
        </button>
      </div>
      <p>
        Passo a passo{' '}
        {solved.includes(buildAttemptKey(lab.id, 'guided')) ? 'concluído' : 'pendente'} · Desafio{' '}
        {solved.includes(buildAttemptKey(lab.id, 'challenge')) ? 'concluído' : 'pendente'}
        {store.locked && ' · sessão sem gravação local'}.
      </p>
      <LabForm
        key={`${mode}:${run}`}
        lab={lab}
        mode={mode}
        onPass={() =>
          store.updateCertifications((progress) =>
            recordBuildLab(progress, buildAttemptKey(lab.id, mode)),
          )
        }
      />
      <RealBuildPractice lab={lab} mode={mode} store={store} />
    </section>
  );
}

function LabForm({
  lab,
  mode,
  onPass,
}: {
  lab: BuildLabDefinition;
  mode: BuildMode;
  onPass: () => void;
}) {
  const scenario = lab.scenario(mode);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<ReturnType<typeof gradeBuild>>();
  function update(id: string, value: string) {
    setAnswers((current) => ({ ...current, [id]: value }));
    setResult(undefined);
  }
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const correction = gradeBuild(scenario, answers);
        setResult(correction);
        if (correction.passed) onPass();
      }}
    >
      <p>{scenario.topology}</p>
      {lab.id.startsWith('ccna-') && (
        <p>
          Use o contexto de cada campo. Escreva um comando completo por linha, sem repetir o prompt.
        </p>
      )}
      {scenario.steps.map((step, index) => (
        <fieldset key={step.title} className="worked-example">
          <legend>
            {index + 1}. {step.title}
          </legend>
          {step.fields.map((entry) => (
            <div className="build-field" key={entry.id}>
              <label>
                {entry.label}
                {entry.kind === 'value' ? (
                  <input
                    type="text"
                    maxLength={240}
                    autoComplete="off"
                    spellCheck={false}
                    value={answers[entry.id] ?? ''}
                    onChange={(event) => update(entry.id, event.target.value)}
                  />
                ) : (
                  <textarea
                    rows={Math.max(2, entry.expected[0].split('\n').length)}
                    maxLength={2000}
                    autoComplete="off"
                    spellCheck={false}
                    value={answers[entry.id] ?? ''}
                    onChange={(event) => update(entry.id, event.target.value)}
                  />
                )}
              </label>
              {mode === 'guided' && (
                <>
                  <p>{entry.instruction}</p>
                  <details>
                    <summary>Ver exemplo · {entry.label}</summary>
                    <pre>{entry.expected[0]}</pre>
                  </details>
                </>
              )}
              {result && (
                <p>
                  {result.results[entry.id]
                    ? 'Configuração válida.'
                    : 'Este campo ainda não atende ao enunciado.'}
                </p>
              )}
            </div>
          ))}
        </fieldset>
      ))}
      <button type="submit">Testar e corrigir configuração</button>
      {result && (
        <div role="status" className={`feedback ${result.passed ? 'positive' : 'negative'}`}>
          <strong>
            {result.passed ? 'Bancada concluída.' : 'Revise a configuração e teste novamente.'}
          </strong>
          <ul>
            {result.checks.map((check) => (
              <li key={check.name}>
                <strong>
                  {check.name} · {check.passed ? 'passou' : 'pendente'}
                </strong>{' '}
                — {check.passed ? check.success : check.failure}
              </li>
            ))}
          </ul>
        </div>
      )}
    </form>
  );
}
