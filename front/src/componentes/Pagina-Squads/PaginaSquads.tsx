import { Link } from 'react-router';
import { useBusca } from '../../hooks/useBusca';
import { buscarSquads } from '../../services/api';
import { lerCodigos } from '../../services/meusSquads';
import AvisoErro from '../Aviso-Erro';
import BotaoInicial from '../Botao-Inicial';
import Carregando from '../Carregando';
import Pagina from '../Pagina';
import './PaginaSquads.css';

const buscarMeusSquads = async (sinal: AbortSignal) => {
  const codigos = lerCodigos();
  return codigos.length ? buscarSquads(codigos, sinal) : [];
};

export const PaginaSquads = () => {
  const { dados: squads, erro, tentarDeNovo } = useBusca(buscarMeusSquads);

  return (
    <Pagina titulo="Squads montados">
      {!!erro && <AvisoErro erro={erro} aoTentarDeNovo={tentarDeNovo} />}
      {!squads && !erro && <Carregando>Carregando os squads...</Carregando>}
      {squads && !squads.length && (
        <>
          <p>Nenhum squad salvo neste navegador ainda.</p>
          <div>
            <BotaoInicial para="/criar-squad">Monte o primeiro</BotaoInicial>
          </div>
        </>
      )}
      {!!squads?.length && (
        <>
          <p>Os últimos squads salvos neste navegador.</p>
          <ul className="squads">
            {squads.map(({ codigo, nome, total, jogadores }) => (
              <li key={codigo}>
                <Link to={`/squads/${codigo}`}>{nome}</Link>
                <span className="squads-total">R$ {total}</span>
                <p>{jogadores.map((jogador) => jogador.nome).join(', ')}</p>
              </li>
            ))}
          </ul>
        </>
      )}
    </Pagina>
  );
};
