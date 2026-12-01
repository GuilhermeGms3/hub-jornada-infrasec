import type { LearningStore } from '../app/useLearning';
import { LabEvidenceImport } from './LabEvidenceImport';
import { correctKcnaEvidence, kcnaCriteria } from './kcna-evidence';
import { localLabs, localSetup } from './kcna-local-steps';

export function KcnaLocalLab({
  kind,
  store,
}: {
  kind: keyof typeof localLabs;
  store: LearningStore;
}) {
  const lab = localLabs[kind];

  return (
    <section className="available-unit" aria-label={lab.title}>
      <h2>{lab.title}</h2>
      <p>
        Execute os comandos no PowerShell na raiz do repositório. Use o cluster descartável
        infrasec-kcna. Os comandos de coleta criam arquivos JSON em %TEMP%. Digite %TEMP% na janela
        de seleção para encontrá-los.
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
          comandos kubectl indicam esse arquivo. Selecione os arquivos de coleta nos campos Antes e
          Depois.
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
      <LabEvidenceImport
        id={kind === 'node' ? 'kcna-node' : 'kcna-service'}
        store={store}
        fields={[
          { label: 'Arquivo Antes', extension: '.json' },
          { label: 'Arquivo Depois', extension: '.json' },
        ]}
        criteria={kcnaCriteria(kind)}
        correct={([before, after]) => correctKcnaEvidence(kind, before, after)}
      />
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
        Use o caderno da semana para guardar suas conclusões sobre a prática.
      </p>
    </section>
  );
}
