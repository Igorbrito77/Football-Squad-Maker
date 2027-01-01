import BotaoInicial from '../Botao-Inicial';
import Camisa from '../Camisa';
import Pagina from '../Pagina';
import './PaginaInicial.css';

// Um squad possível: 5 + 2 + 1 + 1 + 1 = 10.
const EXEMPLO = [1, 2, 5, 1, 1];

export const PaginaInicial = () => (
  <Pagina titulo="Monte seu time dos sonhos com R$ 10">
    <div className="inicio-campo">
      {EXEMPLO.map((valor, i) => (
        <Camisa key={i} valor={valor} />
      ))}
    </div>
    <p className="inicio-texto">
      São cinco vagas e 25 jogadores, de R$ 1 a R$ 5. Dá para levar um craque,
      mas aí o resto do squad sai barato. Salve o seu e mande o link para os
      amigos.
    </p>
    <div className="inicio-botoes">
      <BotaoInicial para="/criar-squad">Monte seu squad</BotaoInicial>
      <BotaoInicial para="/squads" secundario>
        Squads montados
      </BotaoInicial>
    </div>
  </Pagina>
);
