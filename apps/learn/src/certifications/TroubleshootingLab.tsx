import { useState } from 'react';
import type { LabProbe, LabScenario } from './access-lab-model';

export type LabControl = { id: string; label: string; values: string[] };

export function TroubleshootingLab({
  title,
  cases,
  controls,
  probes,
  onResolved,
}: {
  title: string;
  cases: LabScenario[];
  controls: LabControl[];
  probes: LabProbe[];
  onResolved?: (id: string) => void;
}) {
  const [selected, setSelected] = useState(0);
  const [run, setRun] = useState(0);
  const [challenge, setChallenge] = useState(false);
  return (
    <section className="worked-example" aria-label={title}>
      <h3>{title}</h3>
      <p>
        Simulação local. Colete evidências, escolha a causa, altere um parâmetro e reteste. As
        saídas são geradas pela configuração do caso. O cenário volta ao início ao sair da página.
      </p>
      <label>
        Cenário
        <select value={selected} onChange={(e) => setSelected(Number(e.target.value))}>
          {cases.map((scenario, index) => (
            <option value={index} key={scenario.id}>
              {scenario.title}
            </option>
          ))}
        </select>
      </label>
      <label className="option">
        <input
          type="checkbox"
          checked={challenge}
          onChange={(e) => {
            setChallenge(e.target.checked);
            setRun(run + 1);
          }}
        />
        Desafio sem dicas (reinicia o caso)
      </label>
      <button onClick={() => setRun(run + 1)}>Reiniciar caso</button>
      <TroubleshootingCase
        key={selected + ':' + run}
        scenario={cases[selected]}
        controls={controls}
        probes={probes}
        challenge={challenge}
        onResolved={onResolved}
      />
    </section>
  );
}

function TroubleshootingCase({
  scenario,
  controls,
  probes,
  challenge,
  onResolved,
}: {
  scenario: LabScenario;
  controls: LabControl[];
  probes: LabProbe[];
  challenge: boolean;
  onResolved?: (id: string) => void;
}) {
  const [config, setConfig] = useState(scenario.initial);
  const [before, setBefore] = useState<Record<string, string>>({});
  const [after, setAfter] = useState<Record<string, string>>({});
  const [cause, setCause] = useState('');
  const [diagnosis, setDiagnosis] = useState<'idle' | 'wrong' | 'right'>('idle');
  const [change, setChange] = useState('');
  const [command, setCommand] = useState('');
  const [result, setResult] = useState('');
  const diagnosing = diagnosis !== 'right';
  const commandStep = challenge ? scenario.command : undefined;
  const deviations = controls.filter(
    (control) => config[control.id] !== scenario.initial[control.id],
  );

  function apply() {
    if (commandStep) {
      const normalize = (value: string) => value.trim().toLowerCase().replace(/\s+/g, ' ');
      if (normalize(command) !== normalize(commandStep.expected)) {
        setResult(
          'Comando diferente do esperado nesta bancada. Confira o modo e use a forma completa.',
        );
        return;
      }
      setConfig({ ...config, [scenario.diagnosis]: commandStep.expected });
      setAfter({});
      setResult('');
      return;
    }
    const control = controls.find((item) => item.id === change);
    if (!control) return;
    const next = control.values.find((value) => value !== config[control.id]);
    if (!next) return;
    setConfig({ ...config, [control.id]: next });
    setAfter({});
    setResult('');
  }

  function validate() {
    const required = probes.filter((probe) => scenario.verify.includes(probe.id));
    // Compare both the scoped change and the resulting evidence. In the fallback
    // case, bringing RADIUS back would mask the intentionally unavailable server.
    const correct =
      deviations.length === 1 &&
      deviations[0].id === scenario.diagnosis &&
      required.every((probe) => after[probe.id] === probe.run(config));
    if (correct) onResolved?.(scenario.id);
    setResult(
      correct
        ? 'Caso resolvido. As verificações confirmam a recuperação dentro do escopo solicitado.'
        : 'Recuperação ainda não demonstrada. Compare as evidências e mantenha apenas a mudança que trata a causa identificada.',
    );
  }

  return (
    <>
      <p>{scenario.symptom}</p>
      {!diagnosing && (
        <>
          {!challenge && <p role="status">{scenario.explanation}</p>}
          <details>
            <summary>Consultar evidências anteriores</summary>
            {Object.entries(before).map(([id, output]) => (
              <pre key={id}>{output}</pre>
            ))}
          </details>
          <h4>3. Aplique uma alteração</h4>
          {commandStep ? (
            <label>
              Comando de configuração
              <span>{commandStep.context}</span>
              <input
                type="text"
                autoComplete="off"
                spellCheck={false}
                value={command}
                onChange={(event) => setCommand(event.target.value)}
              />
            </label>
          ) : (
            <label>
              Ajuste de configuração
              <select value={change} onChange={(e) => setChange(e.target.value)}>
                <option value="">Escolha um ajuste</option>
                {controls.map((control) => (
                  <option key={control.id} value={control.id}>
                    {control.label} → {control.values.find((value) => value !== config[control.id])}
                  </option>
                ))}
              </select>
            </label>
          )}
          <button disabled={commandStep ? !command.trim() : !change} onClick={apply}>
            Aplicar alteração
          </button>
          {deviations.length > 0 && (
            <p>
              Alterações aplicadas:{' '}
              {deviations.map((control) => control.label + ' = ' + config[control.id]).join(' · ')}
            </p>
          )}
        </>
      )}
      <h4>{diagnosing ? '1. Colete evidências' : '4. Repita as verificações'}</h4>
      {probes.map((probe) => (
        <button
          type="button"
          key={probe.id}
          onClick={() => {
            const record = diagnosing ? setBefore : setAfter;
            record((previous) => ({ ...previous, [probe.id]: probe.run(config) }));
          }}
        >
          {probe.label}
        </button>
      ))}
      <div aria-live="polite">
        {Object.entries(diagnosing ? before : after).map(([id, output]) => (
          <div key={id}>
            <strong>{probes.find((probe) => probe.id === id)?.label}</strong>
            <pre>{output}</pre>
          </div>
        ))}
      </div>
      {diagnosing ? (
        <>
          <h4>2. Indique a causa</h4>
          <label>
            Causa provável
            <select
              value={cause}
              onChange={(e) => {
                setCause(e.target.value);
                setDiagnosis('idle');
              }}
            >
              <option value="">Escolha uma hipótese</option>
              {controls.map((control) => (
                <option key={control.id} value={control.id}>
                  {control.label}
                </option>
              ))}
            </select>
          </label>
          <button
            disabled={!cause || !scenario.evidence.every((id) => Object.hasOwn(before, id))}
            onClick={() => setDiagnosis(cause === scenario.diagnosis ? 'right' : 'wrong')}
          >
            Confirmar diagnóstico
          </button>
          {!challenge && !scenario.evidence.every((id) => Object.hasOwn(before, id)) && (
            <p>
              Para confirmar, colete{' '}
              {scenario.evidence
                .map((id) => probes.find((probe) => probe.id === id)?.label.toLowerCase())
                .join(' e ')}
              .
            </p>
          )}
          {diagnosis === 'wrong' && (
            <p role="status">
              A hipótese não explica os resultados coletados. Compare a última etapa que funcionou
              com a primeira que falhou.
            </p>
          )}
        </>
      ) : (
        <>
          {!challenge && (
            <p>
              Após alterar, execute{' '}
              {scenario.verify
                .map((id) => probes.find((probe) => probe.id === id)?.label.toLowerCase())
                .join(' e ')}
              .
            </p>
          )}
          <button
            disabled={
              !deviations.length || !scenario.verify.every((id) => Object.hasOwn(after, id))
            }
            onClick={validate}
          >
            Verificar recuperação
          </button>
          {result && <p role="status">{result}</p>}
          {challenge && result.startsWith('Caso resolvido') && <p>{scenario.explanation}</p>}
        </>
      )}
    </>
  );
}
