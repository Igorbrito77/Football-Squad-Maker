import { useEffect, useState } from 'react';
import { buscarJogadores, type DadosDaMontagem } from '../../services/api';
import Cabecalho from '../Cabecalho';
import './PaginaMontagem.css';

// Ainda marca um jogador por linha, como em 2023. O orçamento e o salvar entram na fase 3 da spec 001.
export const PaginaMontagem = () => {
  const [dados, setDados] = useState<DadosDaMontagem>();
  const [falhou, setFalhou] = useState(false);
  const [marcados, setMarcados] = useState<Record<number, number>>({});

  useEffect(() => {
    const controle = new AbortController();
    buscarJogadores(controle.signal)
      .then(setDados)
      .catch(() => {
        if (!controle.signal.aborted) setFalhou(true);
      });
    return () => controle.abort();
  }, []);

  const valores = [...new Set(dados?.jogadores.map((j) => j.valor))];

  return (
    <>
      <Cabecalho />
      <main className="montagem">
        <h1>Monte seu Squad{dados && ` com R$ ${dados.orcamento}`}</h1>

        {falhou && <p role="alert">Não foi possível carregar os jogadores.</p>}
        {!dados && !falhou && (
          <p aria-live="polite">Carregando os jogadores...</p>
        )}

        {valores.map((valor) => (
          <section key={valor} aria-labelledby={`valor-${valor}`}>
            <h2 id={`valor-${valor}`}>R$ {valor}</h2>
            <div className="linha">
              {dados?.jogadores
                .filter((jogador) => jogador.valor === valor)
                .map(({ id, nome }) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={marcados[valor] === id}
                    onClick={() => setMarcados({ ...marcados, [valor]: id })}
                  >
                    {nome}
                  </button>
                ))}
            </div>
          </section>
        ))}
      </main>
    </>
  );
};
