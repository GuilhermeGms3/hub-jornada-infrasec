import { useState } from 'react';
import { download } from '../components/BackupPanel';
import { ccnaAnkiCardCount, ccnaAnkiText } from './ccna-anki-cards';
import catalog from './ccna-anki-catalog.json' with { type: 'json' };

const ccnaAnkiPackages: Readonly<Partial<Record<number, (typeof catalog)['1']>>> = catalog;
type DeckProgress = { deck: string; expected: number; total: number; reviewed: number };
type AnkiResult = { decks: DeckProgress[]; imported?: number; errors?: string[]; error?: string };

export function CcnaAnkiReview({ week }: { week: number }) {
  const packages = ccnaAnkiPackages[week] ?? [];
  const count = ccnaAnkiCardCount(week);
  const [progress, setProgress] = useState<DeckProgress[]>();
  const [busy, setBusy] = useState<'status' | 'import'>();
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  if (!count && !packages.length) return null;

  async function request(operation: 'status' | 'import') {
    setBusy(operation);
    setError('');
    setFeedback('');
    try {
      const response = await fetch(`/__anki/week/${week}/${operation}`, {
        method: 'POST',
        headers: { 'x-infrasec-anki': '1' },
      });
      if (!response.headers.get('content-type')?.includes('application/json'))
        throw new Error('Abra o Hub pelo servidor local para usar a integração.');
      const result = (await response.json()) as AnkiResult;
      if (!response.ok || !Array.isArray(result.decks))
        throw new Error(result.error ?? 'O Hub não conseguiu consultar o Anki.');
      setProgress(result.decks);
      if (operation === 'import') {
        setFeedback(`Pacotes importados nesta operação: ${result.imported ?? 0}.`);
        if (result.errors?.length)
          setError(
            `Falha ao importar: ${result.errors.join(' · ')}. Confira o acervo e tente novamente.`,
          );
      }
    } catch (failure) {
      setProgress(undefined);
      setError(failure instanceof Error ? failure.message : 'Não foi possível conectar ao Anki.');
    } finally {
      setBusy(undefined);
    }
  }

  return (
    <section className="available-unit" aria-label="Revisão com Anki">
      <h2>Revisão com Anki</h2>
      {packages.length > 0 && (
        <>
          <div className="actions">
            <button type="button" disabled={Boolean(busy)} onClick={() => void request('import')}>
              Importar baralhos da semana
            </button>
            <button type="button" disabled={Boolean(busy)} onClick={() => void request('status')}>
              Consultar progresso no Anki
            </button>
          </div>
          {busy && (
            <p role="status">
              {busy === 'import'
                ? 'Importando os baralhos pendentes…'
                : 'Consultando a coleção aberta no Anki…'}
            </p>
          )}
          {feedback && <p role="status">{feedback}</p>}
          {error && <p role="alert">{error}</p>}
          {progress && (
            <ul aria-label="Progresso por baralho">
              {progress.map(({ deck, expected, total, reviewed }) => (
                <li key={deck}>
                  <strong>{deck}</strong>
                  {' · '}
                  {total === 0
                    ? 'Ainda por importar'
                    : `${reviewed}/${total} cartões respondidos pelo menos uma vez`}
                  {total > 0 && total < expected && ' · coleção parcial'}
                </li>
              ))}
            </ul>
          )}
          <details className="week-row">
            <summary>Conectar o Anki pela primeira vez</summary>
            <p>
              No Anki Desktop, abra Ferramentas → Complementos → Obter complementos. Use o código{' '}
              <code>2055492159</code> para instalar o Anki-Connect e reinicie o Anki. Mantenha seu
              perfil de estudo aberto para importar e consultar os cartões.
            </p>
          </details>
        </>
      )}
      {count > 0 && (
        <>
          <button
            type="button"
            onClick={() =>
              download(
                `infrasec-ccna-semana-${week}.tsv`,
                ccnaAnkiText(week),
                'text/tab-separated-values;charset=utf-8',
              )
            }
          >
            Baixar {count} cartões em português para o Anki
          </button>
          <p>
            No Anki Desktop, abra Arquivo → Importar e selecione o .tsv. Escolha o tipo de nota
            Básico, mapeie Frente e Verso e selecione o baralho onde quer revisar.
          </p>
        </>
      )}
      {packages.length > 0 && (
        <details className="week-row">
          <summary>Pacotes do acervo para esta semana ({packages.length})</summary>
          <p>
            Em Arquivo → Importar no Anki, abra sua pasta <code>CCNA/Flashcards-Anki</code> e
            selecione um dos .apkg abaixo. Os pacotes originais podem ter cartões em inglês.
          </p>
          <ul>
            {packages.map(({ file }) => (
              <li key={file}>{file}</li>
            ))}
          </ul>
        </details>
      )}
      <p className="scope-note">
        O Anki agenda as revisões dos cartões. Aulas, labs e simulados continuam registrados no Hub.
      </p>
    </section>
  );
}
