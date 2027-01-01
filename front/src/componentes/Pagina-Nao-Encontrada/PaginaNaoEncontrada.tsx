import BotaoInicial from '../Botao-Inicial';
import Pagina from '../Pagina';

export const PaginaNaoEncontrada = () => (
  <Pagina titulo="Página não encontrada">
    <p>Este endereço não existe. Que tal montar um squad?</p>
    <div>
      <BotaoInicial para="/criar-squad">Monte seu squad</BotaoInicial>
    </div>
  </Pagina>
);
