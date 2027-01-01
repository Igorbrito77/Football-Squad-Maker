import { useCallback, useState } from 'react';
import { useParams } from 'react-router';
import { useBusca } from '../../hooks/useBusca';
import { buscarSquad, ErroDaApi, type Squad } from '../../services/api';
import AvisoErro from '../Aviso-Erro';
import BotaoInicial from '../Botao-Inicial';
import Camisa from '../Camisa';
import Carregando from '../Carregando';
import Pagina from '../Pagina';
import './PaginaSquad.css';

export const PaginaSquad = () => {
  const { codigo = '' } = useParams();
  const buscar = useCallback(
    (sinal: AbortSignal) => buscarSquad(codigo, sinal),
    [codigo],
  );
  const { dados: squad, erro, tentarDeNovo } = useBusca(buscar);

  if (erro instanceof ErroDaApi && erro.status === 404) {
    return (
      <Pagina titulo="Squad não encontrado">
        <p>Confira se o link está completo, ou monte o seu.</p>
        <div>
          <BotaoInicial para="/criar-squad">Monte seu squad</BotaoInicial>
        </div>
      </Pagina>
    );
  }

  return (
    <Pagina titulo={squad?.nome ?? 'Squad'}>
      {squad && <Detalhes {...squad} />}
      {!!erro && <AvisoErro erro={erro} aoTentarDeNovo={tentarDeNovo} />}
      {!squad && !erro && <Carregando>Carregando o squad...</Carregando>}
    </Pagina>
  );
};

const Detalhes = ({ codigo, jogadores, total }: Squad) => {
  const [aviso, setAviso] = useState('');
  const link = `${window.location.origin}/squads/${codigo}`;

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setAviso('Link copiado!');
    } catch {
      setAviso('Não deu para copiar. Selecione o link e copie.');
    }
  };

  return (
    <>
      <section className="escalacao" aria-label="Jogadores">
        <ul>
          {jogadores.map(({ id, nome, valor }) => (
            <li key={id}>
              <Camisa valor={valor} />
              <strong>{nome}</strong>
              <span>R$ {valor}</span>
            </li>
          ))}
        </ul>
        <p className="escalacao-total">
          Total <strong>R$ {total}</strong>
        </p>
      </section>

      <div className="compartilhar">
        <label htmlFor="link">Mande este link para mostrar o squad</label>
        <div className="compartilhar-linha">
          <input
            id="link"
            value={link}
            readOnly
            onFocus={(evento) => evento.target.select()}
          />
          <button className="botao" type="button" onClick={copiar}>
            Copiar link
          </button>
        </div>
        <p aria-live="polite">{aviso}</p>
      </div>

      <div>
        <BotaoInicial para="/criar-squad" secundario>
          Montar outro
        </BotaoInicial>
      </div>
    </>
  );
};
