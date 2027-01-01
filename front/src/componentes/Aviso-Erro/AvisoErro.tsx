import { mensagemDe } from '../../services/api';
import './AvisoErro.css';

interface Props {
  erro: unknown;
  aoTentarDeNovo?: () => void;
}

export const AvisoErro = ({ erro, aoTentarDeNovo }: Props) => (
  <div className="aviso-erro" role="alert">
    <p>{mensagemDe(erro)}</p>
    {aoTentarDeNovo && (
      <button className="botao" type="button" onClick={aoTentarDeNovo}>
        Tentar de novo
      </button>
    )}
  </div>
);
