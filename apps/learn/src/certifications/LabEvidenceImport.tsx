import { useRef, useState } from 'react';
import type { LearningStore } from '../app/useLearning';
import { saveLabResult } from './model';
import type { LabCheck, LabCorrection, LabId } from './lab-records';

const maxBytes = 160_000;
type Field = { label: string; extension: '.json' | '.txt' | '.cfg'; alternateExtension?: '.txt' };
type LoadedFile = { name: string; text: string };
type ReadState = { loading: true } | { error: string } | LoadedFile;

export function LabEvidenceImport({
  id,
  store,
  fields,
  criteria,
  correct,
}: {
  id: LabId;
  store: LearningStore;
  fields: Field[];
  criteria: LabCheck[];
  correct: (inputs: string[]) => LabCorrection;
}) {
  const [files, setFiles] = useState<Record<number, ReadState>>({});
  const [error, setError] = useState('');
  const requests = useRef<Record<number, number>>({});
  const saved = store.envelope.certifications?.labs?.[id];

  function update(index: number, value: ReadState) {
    setFiles((previous) => ({ ...previous, [index]: value }));
  }

  async function load(index: number, file: File | undefined) {
    const request = (requests.current[index] ?? 0) + 1;
    requests.current[index] = request;
    setError('');
    if (!file) {
      setFiles((previous) =>
        Object.fromEntries(Object.entries(previous).filter(([key]) => Number(key) !== index)),
      );
      return;
    }
    const field = fields[index];
    const extensions = [
      field.extension,
      ...(field.alternateExtension ? [field.alternateExtension] : []),
    ];
    if (
      !extensions.some((extension) => file.name.toLowerCase().endsWith(extension)) ||
      !file.size ||
      file.size > maxBytes
    ) {
      update(index, {
        error: `Escolha um arquivo ${extensions.join(' ou ')} com conteúdo e até 160 kB.`,
      });
      return;
    }
    update(index, { loading: true });
    try {
      const text = await file.text();
      if (requests.current[index] === request) update(index, { name: file.name, text });
    } catch {
      if (requests.current[index] === request)
        update(index, { error: 'Não foi possível ler o arquivo.' });
    }
  }

  const selected = fields.map((_, index) => {
    const file = files[index];
    return file && 'text' in file ? file : undefined;
  });

  return (
    <section className="worked-example" aria-label="Importação e correção do laboratório">
      <h3>Importar e corrigir evidências</h3>
      <p>
        Selecione os arquivos exportados da bancada. O Hub guarda a última correção no progresso e
        no backup.
      </p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (selected.some((file) => !file)) return;
          const result = correct(selected.map((file) => file!.text));
          if ('error' in result) {
            setError(result.error);
            return;
          }
          setError('');
          store.updateCertifications((progress) =>
            saveLabResult(
              progress,
              id,
              result.checks.map((check) => check.pass),
            ),
          );
          setFiles({});
          event.currentTarget.reset();
        }}
      >
        {fields.map((field, index) => {
          const state = files[index];
          return (
            <div key={field.label}>
              <label>
                {field.label}
                <input
                  type="file"
                  accept={[field.extension, field.alternateExtension].filter(Boolean).join(',')}
                  onChange={(event) => void load(index, event.target.files?.[0])}
                />
              </label>
              {state && (
                <p role="status">
                  {'loading' in state
                    ? 'Lendo arquivo…'
                    : 'error' in state
                      ? state.error
                      : `Pronto para corrigir: ${state.name}`}
                </p>
              )}
            </div>
          );
        })}
        <button type="submit" disabled={selected.some((file) => !file)}>
          Corrigir evidências
        </button>
        {error && <p role="alert">{error}</p>}
      </form>
      {saved && (
        <div className="feedback" role="status">
          <strong>
            {saved.passed.every(Boolean)
              ? 'Evidências compatíveis com o resultado esperado.'
              : 'Revise as evidências abaixo.'}
          </strong>
          <p>
            {store.locked
              ? 'Correção nesta sessão. Exporte uma cópia para preservá-la.'
              : 'Última correção salva'}{' '}
            · {new Date(saved.at).toLocaleString('pt-BR')}
            {selected.some(Boolean) ? ' · Novos arquivos aguardam correção.' : ''}
          </p>
          <ul>
            {criteria.map((check, i) => (
              <li key={check.text}>
                {saved.passed[i] ? 'Confirmado' : 'Pendente'} — {check.text}
              </li>
            ))}
          </ul>
        </div>
      )}
      <p className="scope-note">
        A análise usa os dados selecionados. Os arquivos brutos são descartados após a correção.
      </p>
    </section>
  );
}
