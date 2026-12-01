import { useState } from 'react';
import { correctKcnaEvidence } from './kcna-evidence';
import { localLabs, localSetup } from './kcna-local-steps';

export function KcnaLocalLab({ kind }: { kind: keyof typeof localLabs }) {
  const lab = localLabs[kind];
  const [before, setBefore] = useState('');
  const [after, setAfter] = useState('');
  const [result, setResult] = useState<ReturnType<typeof correctKcnaEvidence>>();

  return (
    <section className="available-unit" aria-label={lab.title}>
      <h2>{lab.title}</h2>
      <p>
        Execute os comandos no PowerShell na raiz do repositório. Use o cluster descartável
        infrasec-kcna. O Hub confere as evidências coladas nesta sessão.
      </p>
      <details>
        <summary>Preparar o cluster descartável</summary>
        <p>
          Você precisa de Docker Linux ativo e de kind e kubectl no PATH. Execute a preparação uma
          vez. Se já criou a bancada, rode só a primeira e a última linha para definir o kubeconfig
          e consultar os nós.
        </p>
        <pre>{localSetup}</pre>
        <p>
          Use o mesmo terminal nos dois labs. O kubeconfig fica no diretório temporário e todos os
          comandos kubectl indicam esse arquivo. Cole somente as saídas de coleta.
        </p>
        <p>
          <a href="https://kind.sigs.k8s.io/docs/user/quick-start/">
            Instalação e requisitos do kind
          </a>
        </p>
      </details>
      <ol>
        {lab.steps.map((step) => (
          <li key={step.title}>
            <h3>{step.title}</h3>
            <p>{step.hint}</p>
            <pre>{step.command}</pre>
          </li>
        ))}
      </ol>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setResult(correctKcnaEvidence(kind, before, after));
        }}
      >
        <h3>Corrigir evidências do cluster</h3>
        <p>Use apenas a saída JSON deste comando, coletada nos dois momentos indicados.</p>
        <pre>{lab.collect}</pre>
        <label>
          Antes
          <textarea
            value={before}
            maxLength={160000}
            rows={5}
            spellCheck={false}
            onChange={(event) => {
              setBefore(event.target.value);
              setResult(undefined);
            }}
          />
        </label>
        <label>
          Depois
          <textarea
            value={after}
            maxLength={160000}
            rows={5}
            spellCheck={false}
            onChange={(event) => {
              setAfter(event.target.value);
              setResult(undefined);
            }}
          />
        </label>
        <button type="submit" disabled={!before.trim() || !after.trim()}>
          Corrigir evidências
        </button>
        {result && (
          <div className="feedback" role="status">
            {result.error ?? (
              <>
                <strong>
                  {result.checks?.every((check) => check.pass)
                    ? 'Evidências compatíveis com o resultado esperado.'
                    : 'Revise as evidências abaixo.'}
                </strong>
                <ul>
                  {result.checks?.map((check) => (
                    <li key={check.text}>
                      {check.pass ? 'Confirmado' : 'Pendente'} — {check.text}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}
      </form>
      <details>
        <summary>Repetir ou encerrar a bancada</summary>
        {kind === 'service' && (
          <>
            <p>
              Para repetir, volte ao selector inicial e confira que os endpoints foram retirados
              antes de coletar.
            </p>
            <pre>
              {'kubectl --kubeconfig $cfg -n kcna-service set selector service/portal app=frontend'}
            </pre>
          </>
        )}
        <p>Quando terminar os dois labs, este comando remove o cluster e os recursos de estudo.</p>
        <pre>kind delete cluster --name infrasec-kcna --kubeconfig $cfg</pre>
      </details>
      <p className="scope-note">
        A correção descreve o que as listas fornecidas mostram. As saídas coladas ficam na memória
        desta página. Use o caderno da semana para guardar suas conclusões.
      </p>
    </section>
  );
}
