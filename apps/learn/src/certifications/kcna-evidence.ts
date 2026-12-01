import type { LabCorrection } from './lab-records';
type RecordValue = Record<string, unknown>;
type Kind = 'node' | 'service';

function object(value: unknown): RecordValue {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as RecordValue)
    : {};
}

function list(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function read(input: string): RecordValue[] | null {
  try {
    if (input.length > 160_000) return null;
    const parsed = object(JSON.parse(input.replace(/^\uFEFF/, '')));
    return parsed.kind === 'List' && Array.isArray(parsed.items) ? parsed.items.map(object) : null;
  } catch {
    return null;
  }
}

const metadata = (item: RecordValue) => object(item.metadata);
const spec = (item: RecordValue) => object(item.spec);

function ready(item: RecordValue) {
  return object(list(object(item.status).conditions).find((c) => object(c).type === 'Ready'))
    .status;
}

function apiPods(items: RecordValue[], namespace: string) {
  return items.filter(
    (item) =>
      item.kind === 'Pod' &&
      metadata(item).namespace === namespace &&
      object(metadata(item).labels).app === 'api' &&
      !metadata(item).deletionTimestamp,
  );
}

const failedWorker = 'infrasec-kcna-worker';
const spareWorker = 'infrasec-kcna-worker2';
const readyAt = (items: RecordValue[], name: string) =>
  ready(items.find((item) => item.kind === 'Node' && metadata(item).name === name) ?? {});

function nodeChecks(before: RecordValue[], after: RecordValue[]) {
  const original = apiPods(before, 'kcna-node').find(
    (pod) =>
      spec(pod).nodeName === failedWorker &&
      ready(pod) === 'True' &&
      typeof metadata(pod).uid === 'string',
  );
  const replacement = apiPods(after, 'kcna-node').find(
    (pod) =>
      spec(pod).nodeName === spareWorker &&
      ready(pod) === 'True' &&
      typeof metadata(pod).uid === 'string' &&
      metadata(pod).uid !== metadata(original ?? {}).uid,
  );
  return [
    {
      pass: Boolean(original) && readyAt(before, failedWorker) === 'True',
      text: 'Antes: API pronta no primeiro worker e nó Ready.',
    },
    {
      pass: ['False', 'Unknown'].includes(String(readyAt(after, failedWorker))),
      text: 'Depois: a condição Ready do primeiro worker é False ou Unknown. Colete enquanto o container estiver parado.',
    },
    {
      pass: Boolean(original && replacement) && readyAt(after, spareWorker) === 'True',
      text: 'Depois: outro UID está pronto no segundo worker. O controlador criou outro Pod.',
    },
  ];
}

function serviceState(items: RecordValue[]) {
  const svc =
    items.find(
      (item) =>
        item.kind === 'Service' &&
        metadata(item).namespace === 'kcna-service' &&
        metadata(item).name === 'portal',
    ) ?? {};
  const slices = items.filter(
    (item) =>
      item.kind === 'EndpointSlice' &&
      metadata(item).namespace === 'kcna-service' &&
      object(metadata(item).labels)['kubernetes.io/service-name'] === 'portal',
  );
  const endpoints = slices.flatMap((slice) => list(slice.endpoints).map(object));
  return { selector: object(spec(svc).selector).app, slices, endpoints, ip: spec(svc).clusterIP };
}

function serviceChecks(before: RecordValue[], after: RecordValue[]) {
  const initial = serviceState(before);
  const final = serviceState(after);
  const oldReady = apiPods(before, 'kcna-service').some((pod) => ready(pod) === 'True');
  const newReady = apiPods(after, 'kcna-service').filter((pod) => ready(pod) === 'True');
  const readyEndpoints = final.endpoints.filter(
    (endpoint) => object(endpoint.conditions).ready === true,
  );
  return [
    {
      pass: Boolean(
        initial.ip &&
        initial.slices.length &&
        initial.selector === 'frontend' &&
        oldReady &&
        initial.endpoints.length === 0,
      ),
      text: 'Antes: portal tem ClusterIP e selector frontend, a API está pronta e o EndpointSlice não tem destinos.',
    },
    {
      pass: final.selector === 'api' && Boolean(initial.ip) && initial.ip === final.ip,
      text: 'Depois: selector app=api com o mesmo ClusterIP.',
    },
    {
      pass:
        readyEndpoints.length > 0 &&
        readyEndpoints.every((endpoint) =>
          newReady.some((pod) => {
            const target = object(endpoint.targetRef);
            const podIp = object(pod.status).podIP;
            return (
              target.kind === 'Pod' &&
              target.uid === metadata(pod).uid &&
              typeof podIp === 'string' &&
              list(endpoint.addresses).includes(podIp)
            );
          }),
        ),
      text: 'Depois: todo destino pronto do portal referencia o UID e o IP de um Pod pronto da API.',
    },
  ];
}

export function kcnaCriteria(kind: Kind) {
  return kind === 'node' ? nodeChecks([], []) : serviceChecks([], []);
}

export function correctKcnaEvidence(kind: Kind, before: string, after: string): LabCorrection {
  const initial = read(before);
  const final = read(after);
  if (!initial || !final) {
    return {
      error: 'Importe os dois arquivos JSON completos gerados pelos comandos de coleta.',
    };
  }
  return { checks: kind === 'node' ? nodeChecks(initial, final) : serviceChecks(initial, final) };
}
