import { download } from '../components/BackupPanel';
import { ccnaAnkiCardCount, ccnaAnkiText } from './ccna-anki-cards';
import { ccnaAnkiPackages } from './ccna-anki-catalog';

export function CcnaAnkiReview({ week }: { week: number }) {
  const packages = ccnaAnkiPackages[week] ?? [];
  const count = ccnaAnkiCardCount(week);
  if (!count && !packages.length) return null;

  return (
    <section className="available-unit" aria-label="Revisão com Anki">
      <h2>Revisão com Anki</h2>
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
            {packages.map((filename) => (
              <li key={filename}>{filename}</li>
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
