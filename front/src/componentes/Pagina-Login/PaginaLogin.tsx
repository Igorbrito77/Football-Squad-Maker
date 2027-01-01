import BotaoInicial from '../Botao-Inicial';
import Cabecalho from '../Cabecalho';

export const PaginaLogin = () => (
  <>
    <Cabecalho />
    <main>
      <BotaoInicial para="/criar-squad">Monte seu Squad</BotaoInicial>
      <BotaoInicial para="/squads">Squads montados</BotaoInicial>
    </main>
  </>
);
