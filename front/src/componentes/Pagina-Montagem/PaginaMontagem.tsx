import { useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { useBusca } from '../../hooks/useBusca';
import { maximoDaProxima, somar } from '../../regras';
import {
  buscarJogadores,
  salvarSquad,
  type DadosDaMontagem,
} from '../../services/api';
import { guardarCodigo } from '../../services/meusSquads';
import AvisoErro from '../Aviso-Erro';
import Carregando from '../Carregando';
import CartaoJogador from '../Cartao-Jogador';
import Pagina from '../Pagina';
import Placar from '../Placar';
import './PaginaMontagem.css';

export const PaginaMontagem = () => {
  const { dados, erro, tentarDeNovo } = useBusca(buscarJogadores);

  return (
    <Pagina titulo="Monte seu squad">
      {dados && <Montagem {...dados} />}
      {!!erro && <AvisoErro erro={erro} aoTentarDeNovo={tentarDeNovo} />}
      {!dados && !erro && <Carregando>Carregando os jogadores...</Carregando>}
    </Pagina>
  );
};

const Montagem = ({
  jogadores,
  orcamento,
  tamanho,
  nome: limites,
}: DadosDaMontagem) => {
  const [ids, setIds] = useState<number[]>([]);
  const [nome, setNome] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<unknown>();
  const campoNome = useRef<HTMLInputElement>(null);
  const navegar = useNavigate();

  const escolhidos = ids.map((id) => jogadores.find((j) => j.id === id)!);
  const vagas = tamanho - ids.length;
  const saldo = orcamento - somar(escolhidos);
  const valores = [...new Set(jogadores.map(({ valor }) => valor))];
  const maximo = Math.min(maximoDaProxima(saldo, vagas), Math.max(...valores));

  const nomeCurto = [...nome.trim()].length < limites.minimo;
  const faltas = [
    vagas > 0 && `escolher ${vagas} ${vagas === 1 ? 'jogador' : 'jogadores'}`,
    nomeCurto &&
      `dar um nome de ${limites.minimo} a ${limites.maximo} caracteres`,
  ].filter(Boolean);

  const alternar = (id: number) =>
    setIds((atuais) =>
      atuais.includes(id)
        ? atuais.filter((atual) => atual !== id)
        : [...atuais, id],
    );

  const salvar = async () => {
    setSalvando(true);
    setErro(undefined);
    try {
      const { codigo } = await salvarSquad(nome.trim(), ids);
      guardarCodigo(codigo);
      await navegar(`/squads/${codigo}`);
    } catch (falha) {
      setErro(falha);
      setSalvando(false);
    }
  };

  return (
    <>
      <p>
        Escolha {tamanho} jogadores com R$ {orcamento}. Clique de novo para
        tirar alguém.
      </p>

      <Placar
        escolhidos={escolhidos}
        tamanho={tamanho}
        saldo={saldo}
        maximo={maximo}
        aoTirar={alternar}
        aoCompletar={() => campoNome.current?.focus()}
      />

      {valores.map((valor) => (
        <section key={valor} aria-labelledby={`preco-${valor}`}>
          <div className="faixa-titulo">
            <h2 id={`preco-${valor}`}>R$ {valor}</h2>
            {valor > maximo && (
              <p>
                {vagas > 1 &&
                  `Bloqueados: o próximo pode custar até R$ ${maximo}, para sobrar R$ 1 por vaga.`}
                {vagas === 1 && `Bloqueados: o saldo é de R$ ${saldo}.`}
                {vagas === 0 && 'Squad completo: tire alguém para trocar.'}
              </p>
            )}
          </div>
          <ul className="faixa">
            {jogadores
              .filter((jogador) => jogador.valor === valor)
              .map((jogador) => {
                const escolhido = ids.includes(jogador.id);
                return (
                  <li key={jogador.id}>
                    <CartaoJogador
                      jogador={jogador}
                      escolhido={escolhido}
                      bloqueado={!escolhido && valor > maximo}
                      aoClicar={() => alternar(jogador.id)}
                    />
                  </li>
                );
              })}
          </ul>
        </section>
      ))}

      <form
        className="salvar"
        onSubmit={(evento) => {
          evento.preventDefault();
          if (!salvando && !faltas.length) void salvar();
        }}
      >
        <label htmlFor="nome">Nome do squad</label>
        <div className="salvar-linha">
          <input
            id="nome"
            ref={campoNome}
            value={nome}
            maxLength={limites.maximo}
            autoComplete="off"
            onChange={(evento) => setNome(evento.target.value)}
          />
          <button
            className="botao"
            type="submit"
            disabled={salvando || faltas.length > 0}
          >
            Salvar squad
          </button>
        </div>
        {faltas.length > 0 && <p>Falta {faltas.join(' e ')}.</p>}
        {salvando && <Carregando>Salvando o squad...</Carregando>}
        {!!erro && <AvisoErro erro={erro} />}
      </form>
    </>
  );
};
