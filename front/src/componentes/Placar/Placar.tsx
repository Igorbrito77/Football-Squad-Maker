import type { Jogador } from '../../services/api';
import Camisa from '../Camisa';
import './Placar.css';

interface Props {
  escolhidos: Jogador[];
  tamanho: number;
  saldo: number;
  maximo: number;
  aoTirar: (id: number) => void;
  aoCompletar: () => void;
}

/** Vagas, saldo e preço máximo da próxima escolha. Fica fixo no alto enquanto a pessoa percorre os jogadores. */
export const Placar = ({
  escolhidos,
  tamanho,
  saldo,
  maximo,
  aoTirar,
  aoCompletar,
}: Props) => {
  const vagas = tamanho - escolhidos.length;

  return (
    <section className="placar" aria-label="Seu squad">
      <ul className="placar-vagas">
        {Array.from({ length: tamanho }, (_, i) => {
          const jogador = escolhidos[i];
          return (
            <li key={jogador?.id ?? `vaga-${i}`}>
              {jogador ? (
                <button
                  type="button"
                  title={`Tirar ${jogador.nome}`}
                  onClick={() => aoTirar(jogador.id)}
                >
                  <Camisa valor={jogador.valor} />
                  <span className="placar-nome">
                    <span className="so-leitor">Tirar </span>
                    {jogador.nome}
                  </span>
                </button>
              ) : (
                <>
                  <Camisa />
                  <span className="placar-nome">Vaga</span>
                </>
              )}
            </li>
          );
        })}
      </ul>

      <div className="placar-numeros">
        <div aria-live="polite" aria-atomic="true">
          <p className="placar-saldo">
            Saldo <strong>R$ {saldo}</strong>
          </p>
          <p>
            {vagas > 0
              ? `Próximo jogador: até R$ ${maximo}`
              : 'Squad completo!'}
          </p>
        </div>
        {vagas === 0 && (
          <button className="botao" type="button" onClick={aoCompletar}>
            Dar um nome
          </button>
        )}
      </div>
    </section>
  );
};
