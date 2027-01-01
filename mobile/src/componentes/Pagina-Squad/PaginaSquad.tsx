import { useCallback } from 'react';
import { Share, StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useBusca } from '../../hooks/useBusca';
import { useColunas } from '../../hooks/useColunas';
import { buscarSquad, ErroDaApi, type Squad } from '../../services/api';
import { SITE } from '../../site';
import { cores, fontes } from '../../tema';
import AvisoErro from '../Aviso-Erro';
import Botao from '../Botao';
import BotaoInicial from '../Botao-Inicial';
import Camisa from '../Camisa';
import Carregando from '../Carregando';
import Gramado from '../Gramado';
import Pagina from '../Pagina';
import Texto from '../Texto';

export const PaginaSquad = () => {
  const { codigo } = useLocalSearchParams<{ codigo: string }>();
  const buscar = useCallback(
    (sinal: AbortSignal) => buscarSquad(codigo, sinal),
    [codigo],
  );
  const { dados: squad, erro, tentarDeNovo } = useBusca(buscar);

  if (erro instanceof ErroDaApi && erro.status === 404) {
    return (
      <Pagina titulo="Squad não encontrado">
        <Texto>Não achamos este squad no servidor. Que tal montar outro?</Texto>
        <BotaoInicial para="/criar-squad">Monte seu squad</BotaoInicial>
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

const Detalhes = ({ codigo, nome, jogadores, total }: Squad) => {
  // Margens da tela, mais o espaço interno e a borda do gramado.
  const largura = useColunas({ ocupado: 32 + 24 + 6 });
  const link = `${SITE}/squads/${codigo}`;

  return (
    <>
      <Gramado style={estilos.escalacao} testID="escalacao">
        <View style={estilos.jogadores}>
          {jogadores.map(({ id, nome: jogador, valor }) => (
            <View
              key={id}
              accessible
              style={[estilos.jogador, { width: largura }]}
            >
              <Camisa valor={valor} tamanho={88} />
              <Texto style={estilos.nome}>{jogador}</Texto>
              <Texto style={estilos.branco}>R$ {valor}</Texto>
            </View>
          ))}
        </View>
        <Texto style={estilos.total}>
          Total <Texto style={estilos.valor}>R$ {total}</Texto>
        </Texto>
      </Gramado>

      <View style={estilos.compartilhar}>
        <Texto style={estilos.rotulo}>
          Mande este link para mostrar o squad
        </Texto>
        <Texto selectable>{link}</Texto>
        <Botao
          aoTocar={() => void Share.share({ message: `${nome}: ${link}` })}
        >
          Compartilhar
        </Botao>
      </View>

      <BotaoInicial para="/criar-squad" secundario>
        Montar outro
      </BotaoInicial>
    </>
  );
};

const estilos = StyleSheet.create({
  escalacao: { gap: 24, paddingVertical: 24, paddingHorizontal: 12 },
  jogadores: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    rowGap: 24,
  },
  jogador: { alignItems: 'center', paddingHorizontal: 4 },
  nome: {
    color: cores.branco,
    fontWeight: '700',
    lineHeight: 21,
    textAlign: 'center',
  },
  branco: { color: cores.branco },
  total: {
    color: cores.branco,
    fontFamily: fontes.tituloLeve,
    fontSize: 22,
    lineHeight: 42,
    textAlign: 'center',
  },
  valor: {
    color: cores.amarelo,
    fontFamily: fontes.titulo,
    fontSize: 36,
    lineHeight: 42,
  },
  compartilhar: { gap: 8 },
  rotulo: { fontWeight: '700' },
});
