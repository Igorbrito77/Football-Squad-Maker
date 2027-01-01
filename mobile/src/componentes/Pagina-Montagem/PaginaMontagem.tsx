import { useRef, useState } from 'react';
import {
  Keyboard,
  StyleSheet,
  TextInput,
  View,
  type TextInputInstance,
} from 'react-native';
import { useNavigation, useRouter } from 'expo-router';
import { useBusca } from '../../hooks/useBusca';
import { useColunas } from '../../hooks/useColunas';
import { maximoDaProxima, somar } from '../../regras';
import {
  buscarJogadores,
  salvarSquad,
  type DadosDaMontagem,
} from '../../services/api';
import { guardarCodigo } from '../../services/meusSquads';
import { cores } from '../../tema';
import AvisoErro from '../Aviso-Erro';
import Botao from '../Botao';
import Carregando from '../Carregando';
import CartaoJogador from '../Cartao-Jogador';
import Pagina from '../Pagina';
import Placar from '../Placar';
import Texto from '../Texto';

const TITULO = 'Monte seu squad';
const ESPACO = 12;

export const PaginaMontagem = () => {
  const { dados, erro, tentarDeNovo } = useBusca(buscarJogadores);

  if (dados) return <Montagem {...dados} />;

  return (
    <Pagina titulo={TITULO}>
      {erro ? (
        <AvisoErro erro={erro} aoTentarDeNovo={tentarDeNovo} />
      ) : (
        <Carregando>Carregando os jogadores...</Carregando>
      )}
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
  const enviando = useRef(false);
  const campoNome = useRef<TextInputInstance>(null);
  const largura = useColunas({ ocupado: 32, espaco: ESPACO });
  const navegacao = useNavigation();
  const router = useRouter();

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
    // A ref muda na hora, e o estado, só no próximo desenho da tela: um segundo toque rápido para aqui.
    if (enviando.current || faltas.length) return;
    enviando.current = true;
    setSalvando(true);
    setErro(undefined);
    Keyboard.dismiss();
    try {
      const { codigo } = await salvarSquad(nome.trim(), ids);
      guardarCodigo(codigo);
      // Quem já voltou para outra tela fica nela: o squad aparece em "Squads montados".
      if (navegacao.isFocused()) router.replace(`/squads/${codigo}`);
    } catch (falha) {
      setErro(falha);
      setSalvando(false);
      enviando.current = false;
    }
  };

  return (
    <Pagina
      titulo={TITULO}
      campoNoFim
      introducao={
        <Texto>
          Escolha {tamanho} jogadores com R$ {orcamento}. Toque de novo para
          tirar alguém.
        </Texto>
      }
      fixo={
        <Placar
          escolhidos={escolhidos}
          tamanho={tamanho}
          saldo={saldo}
          maximo={maximo}
          aoTirar={alternar}
          aoCompletar={() => campoNome.current?.focus()}
        />
      }
    >
      {valores.map((valor) => (
        <View key={valor} testID={`preco-${valor}`}>
          <Texto tipo="subtitulo">R$ {valor}</Texto>
          {valor > maximo && (
            <Texto style={estilos.motivo}>
              {vagas > 1 &&
                `Bloqueados: o próximo pode custar até R$ ${maximo}, para sobrar R$ 1 por vaga.`}
              {vagas === 1 && `Bloqueados: o saldo é de R$ ${saldo}.`}
              {vagas === 0 && 'Squad completo: tire alguém para trocar.'}
            </Texto>
          )}
          <View style={estilos.faixa}>
            {jogadores
              .filter((jogador) => jogador.valor === valor)
              .map((jogador) => {
                const escolhido = ids.includes(jogador.id);
                return (
                  <CartaoJogador
                    key={jogador.id}
                    jogador={jogador}
                    largura={largura}
                    escolhido={escolhido}
                    bloqueado={!escolhido && valor > maximo}
                    aoTocar={() => alternar(jogador.id)}
                  />
                );
              })}
          </View>
        </View>
      ))}

      <View style={estilos.salvar}>
        <Texto style={estilos.rotulo}>Nome do squad</Texto>
        <TextInput
          ref={campoNome}
          aria-label="Nome do squad"
          style={estilos.campo}
          value={nome}
          maxLength={limites.maximo}
          autoComplete="off"
          returnKeyType="done"
          onChangeText={setNome}
          onSubmitEditing={() => void salvar()}
        />
        <Botao
          desativado={salvando || faltas.length > 0}
          aoTocar={() => void salvar()}
        >
          Salvar squad
        </Botao>
        {faltas.length > 0 && <Texto>Falta {faltas.join(' e ')}.</Texto>}
        {salvando && <Carregando>Salvando o squad...</Carregando>}
        {!!erro && <AvisoErro erro={erro} />}
      </View>
    </Pagina>
  );
};

const estilos = StyleSheet.create({
  motivo: { color: cores.tintaSuave },
  faixa: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: ESPACO,
    marginTop: 8,
  },
  salvar: {
    gap: 12,
    padding: 20,
    borderWidth: 2,
    borderColor: cores.tinta,
    borderRadius: 10,
    backgroundColor: cores.papel,
  },
  rotulo: { fontWeight: '700' },
  campo: {
    padding: 12,
    borderWidth: 2,
    borderColor: cores.tintaSuave,
    borderRadius: 8,
    color: cores.tinta,
    fontSize: 16,
  },
});
