import { useState } from 'react';
import {
  aaaCases,
  aaaControls,
  aaaProbes,
  wirelessCases,
  wirelessControls,
  wirelessProbes,
} from './access-lab-model';

export function AccessLab({ kind }: { kind: 'aaa' | 'wireless' }) {
  const [selected, setSelected] = useState(0);
  const [run, setRun] = useState(0);
  const cases = kind === 'aaa' ? aaaCases : wirelessCases;
  return (
    <section
      className="worked-example"
      aria-label={kind === 'aaa' ? 'Bancada AAA' : 'Bancada wireless'}
    >
      <h3>{kind === 'aaa' ? 'Bancada AAA' : 'Bancada wireless'}</h3>
      <p>
        Simulação local. Colete evidências, escolha a causa, altere um parâmetro e reteste. As
        saídas são geradas pela configuração do caso. A sessão é reiniciada ao sair da página.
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
      <button onClick={() => setRun(run + 1)}>Reiniciar caso</button>
      <AccessScenario key={kind + selected + ':' + run} kind={kind} selected={selected} />
    </section>
  );
}

function AccessScenario({ kind, selected }: { kind: 'aaa' | 'wireless'; selected: number }) {
  const aaa = kind === 'aaa';
  const scenario = (aaa ? aaaCases : wirelessCases)[selected];
  const controls = aaa ? aaaControls : wirelessControls;
  const probes = aaa ? aaaProbes : wirelessProbes;
  const [config, setConfig] = useState(scenario.initial);
  const [before, setBefore] = useState<Record<string, string>>({});
  const [after, setAfter] = useState<Record<string, string>>({});
  const [cause, setCause] = useState('');
  const [diagnosis, setDiagnosis] = useState<'idle' | 'wrong' | 'right'>('idle');
  const [change, setChange] = useState('');
  const [result, setResult] = useState('');
  const diagnosing = diagnosis !== 'right';
  const deviations = controls.filter(
    (control) => config[control.id] !== scenario.initial[control.id],
  );

  function apply() {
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
          <p role="status">{scenario.explanation}</p>
          <details>
            <summary>Consultar evidências anteriores</summary>
            {Object.entries(before).map(([id, output]) => (
              <pre key={id}>{output}</pre>
            ))}
          </details>
          <h4>3. Aplique uma alteração</h4>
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
          <button disabled={!change} onClick={apply}>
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
          {!scenario.evidence.every((id) => Object.hasOwn(before, id)) && (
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
          <p>
            Após alterar, execute{' '}
            {scenario.verify
              .map((id) => probes.find((probe) => probe.id === id)?.label.toLowerCase())
              .join(' e ')}
            .
          </p>
          <button
            disabled={
              !deviations.length || !scenario.verify.every((id) => Object.hasOwn(after, id))
            }
            onClick={validate}
          >
            Verificar recuperação
          </button>
          {result && <p role="status">{result}</p>}
        </>
      )}
    </>
  );
}
