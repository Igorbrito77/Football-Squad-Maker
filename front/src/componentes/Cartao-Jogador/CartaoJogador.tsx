import type { Jogador } from '../../services/api';
import Camisa from '../Camisa';
import './CartaoJogador.css';

interface Props {
  jogador: Jogador;
  escolhido: boolean;
  bloqueado: boolean;
  aoClicar: () => void;
}

export const CartaoJogador = ({
  jogador: { nome, valor },
  escolhido,
  bloqueado,
  aoClicar,
}: Props) => (
  <button
    className="cartao"
    type="button"
    aria-pressed={escolhido}
    disabled={bloqueado}
    onClick={aoClicar}
  >
    <Camisa valor={valor} />
    <span className="cartao-nome">{nome}</span>
    <span className="cartao-preco">R$ {valor}</span>
    {escolhido && <span className="cartao-situacao">✓ No squad</span>}
    {bloqueado && <span className="cartao-situacao">Bloqueado</span>}
  </button>
);
