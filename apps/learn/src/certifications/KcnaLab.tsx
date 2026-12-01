import { useState } from 'react';
import { K8SSIM_NODEFAIL } from './kubernetes-visual/nodefail.js';

const timeline = [
  [0, 'Estado inicial'],
  [1, 'Após parar o nó'],
  [51, 'Após detecção'],
  [351, 'Após tolerância'],
  [356, 'Após iniciar a réplica'],
] as const;

export function NodeFailureLab() {
  const [sim, setSim] = useState(() => K8SSIM_NODEFAIL.create({ until: 400 }));
  const [snapshot, setSnapshot] = useState(() => sim.get());
  const [prediction, setPrediction] = useState('');
  const [started, setStarted] = useState(false);
  const stats = K8SSIM_NODEFAIL.stats(snapshot.state);
  const failedNode = snapshot.state.nodes[2];

  function stopNode() {
    sim.down(2);
    setSnapshot(sim.stepForward());
    setStarted(true);
  }

  function reset() {
    const fresh = K8SSIM_NODEFAIL.create({ until: 400 });
    setSim(fresh);
    setSnapshot(fresh.get());
    setPrediction('');
    setStarted(false);
  }

  return (
    <section className="available-unit" aria-label="Bancada de falha de nó">
      <h2>Bancada de falha de nó</h2>
      <p>
        Preveja o que ocorrerá com a API quando o node-3 parar. Depois avance pelos instantes e
        compare com a previsão. Os tempos são parâmetros deste cenário.
      </p>
      <label>
        Minha previsão
        <select
          value={prediction}
          onChange={(event) => setPrediction(event.target.value)}
          disabled={started}
        >
          <option value="">Selecione uma previsão</option>
          <option value="move">O mesmo Pod muda de nó imediatamente</option>
          <option value="replace">A falha é detectada e outra réplica é criada depois</option>
          <option value="dns">O DNS recria o Pod afetado</option>
        </select>
      </label>
      <button disabled={started || !prediction} onClick={stopNode}>
        Parar node-3
      </button>{' '}
      <button onClick={reset}>Reiniciar simulação</button>
      {started && (
        <div className="actions" aria-label="Linha do tempo">
          {timeline.map(([time, label]) => (
            <button
              key={time}
              aria-pressed={snapshot.t === time}
              onClick={() => setSnapshot(sim.seek(time))}
            >
              {time} s · {label}
            </button>
          ))}
        </div>
      )}
      <div aria-live="polite">
        <p>
          <strong>{snapshot.t} s</strong> · node-3 {failedNode.up ? 'em execução' : 'parado'} ·
          condição observada {failedNode.ready ? 'Ready' : 'NotReady'} · último Lease em{' '}
          {failedNode.beat} s.
        </p>
        <p>
          Endpoints prontos da API no modelo: {stats.eps}. Destinos anunciados que falham:{' '}
          {stats.failing}.
        </p>
        <ul>
          {snapshot.state.pods.map((pod) => (
            <li key={pod.name}>
              {pod.name} · {pod.node === null ? 'sem nó' : snapshot.state.nodes[pod.node].name} ·{' '}
              {pod.term ? 'Terminating' : pod.phase} ·{' '}
              {pod.ready ? 'pronto' : 'indisponível para o Service'}
            </li>
          ))}
        </ul>
      </div>
      {started && snapshot.t >= 356 && (
        <p className="feedback" role="status">
          {prediction === 'replace' ? 'Previsão confirmada.' : 'Revise a previsão.'} Compare api-3 e
          api-4: são Pods diferentes. O ReplicaSet repôs a réplica, e o scheduler escolheu outro nó.
          O StatefulSet mantém a identidade db-0 enquanto o objeto antigo existe neste modelo.
        </p>
      )}
      <Credits />
    </section>
  );
}

export function ServiceEndpointsLab() {
  const [selector, setSelector] = useState('app=frontend');
  const [applied, setApplied] = useState(selector);
  const [inspected, setInspected] = useState(false);
  const [verified, setVerified] = useState(false);
  const podLabels = ['app=api', 'app=api', 'app=worker'];
  const matches = podLabels.filter((label) => label === applied).length;
  // The second API Pod matches the selector but fails readiness in this fixture.
  const ready = applied === 'app=api' ? 1 : matches;

  return (
    <section className="available-unit" aria-label="Bancada de Service">
      <h2>Bancada de Service sem endpoints</h2>
      <p>
        O Service portal precisa encaminhar para a API na porta 8080. Identifique por que o
        ClusterIP existe, mas o Service está sem destinos.
      </p>
      <button onClick={() => setInspected(true)}>Inspecionar Service, Pods e EndpointSlices</button>
      {inspected && (
        <>
          <pre>{`Service portal · ClusterIP 10.96.0.20
selector: ${applied} · port: 80 → targetPort: 8080
api-1     app=api      Ready=True
api-2     app=api      Ready=False
worker-1  app=worker   Ready=True`}</pre>
          <p role="status">
            EndpointSlices de portal no modelo: {matches} selecionado(s), {ready} pronto(s).
          </p>
          <label>
            Selector proposto
            <select value={selector} onChange={(event) => setSelector(event.target.value)}>
              {['app=frontend', 'app=api', 'app=worker'].map((label) => (
                <option key={label}>{label}</option>
              ))}
            </select>
          </label>
          <button
            onClick={() => {
              setApplied(selector);
              setVerified(false);
            }}
          >
            Aplicar selector
          </button>{' '}
          <button onClick={() => setVerified(true)}>Testar o Service portal</button>
          {verified && (
            <p role="status" className="feedback">
              {applied === 'app=api'
                ? 'Corrigido. api-1 recebe tráfego; api-2 foi selecionado, mas ainda não está pronto.'
                : applied === 'app=worker'
                  ? 'Há endpoint pronto, mas ele pertence ao worker. O portal requer a API.'
                  : 'Ainda sem destinos: nenhum Pod tem o label selecionado.'}
            </p>
          )}
        </>
      )}
      <Credits />
    </section>
  );
}

function Credits() {
  return (
    <p className="scope-note">
      Simulação didática adaptada de{' '}
      <a href="https://github.com/andrentfs/kubernetes-visual/tree/d48889e7782e6386687cc21ed92ab43061b0cf7e">
        Kubernetes Visual, por André Luiz
      </a>
      . Código MIT e conteúdo <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.
    </p>
  );
}
