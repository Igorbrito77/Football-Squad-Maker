import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useBusca } from '../../hooks/useBusca';
import { buscarSquads } from '../../services/api';
import { lerCodigos } from '../../services/meusSquads';
import { cores, fontes } from '../../tema';
import AvisoErro from '../Aviso-Erro';
import BotaoInicial from '../Botao-Inicial';
import Carregando from '../Carregando';
import Pagina from '../Pagina';
import Texto from '../Texto';

/** Os códigos em um texto só: se ele não mudou, a tela não precisa buscar de novo. */
const lerLista = () => lerCodigos().join(',');

export const PaginaSquads = () => {
  const [codigos, setCodigos] = useState(lerLista);
  const router = useRouter();

  // Esta tela continua viva por baixo das outras. Ao voltar para ela, pode haver squad novo.
  useFocusEffect(useCallback(() => setCodigos(lerLista()), []));

  const buscar = useCallback(
    async (sinal: AbortSignal) =>
      codigos ? buscarSquads(codigos.split(','), sinal) : [],
    [codigos],
  );
  const { dados: squads, erro, tentarDeNovo } = useBusca(buscar);

  return (
    <Pagina titulo="Squads montados">
      {!!erro && <AvisoErro erro={erro} aoTentarDeNovo={tentarDeNovo} />}
      {!squads && !erro && <Carregando>Carregando os squads...</Carregando>}
      {squads && !squads.length && (
        <>
          <Texto>Nenhum squad salvo neste celular ainda.</Texto>
          <BotaoInicial para="/criar-squad">Monte o primeiro</BotaoInicial>
        </>
      )}
      {!!squads?.length && (
        <>
          <Texto>Os últimos squads salvos neste celular.</Texto>
          <View style={estilos.squads}>
            {squads.map(({ codigo, nome, total, jogadores }) => (
              <Pressable
                key={codigo}
                role="link"
                onPress={() => router.navigate(`/squads/${codigo}`)}
                style={({ pressed }) => [
                  estilos.squad,
                  pressed && estilos.tocado,
                ]}
              >
                <View style={estilos.linha}>
                  <Texto style={[estilos.destaque, estilos.nome]}>{nome}</Texto>
                  <Texto style={estilos.destaque}>R$&nbsp;{total}</Texto>
                </View>
                <Texto style={estilos.jogadores}>
                  {jogadores.map((jogador) => jogador.nome).join(', ')}
                </Texto>
              </Pressable>
            ))}
          </View>
        </>
      )}
    </Pagina>
  );
};

const estilos = StyleSheet.create({
  squads: { gap: 12 },
  squad: {
    gap: 4,
    padding: 16,
    borderWidth: 2,
    borderColor: cores.linha,
    borderRadius: 10,
    backgroundColor: cores.papel,
  },
  tocado: { borderColor: cores.tinta },
  linha: { flexDirection: 'row', gap: 16 },
  destaque: { fontFamily: fontes.titulo, fontSize: 24, lineHeight: 29 },
  nome: { flex: 1 },
  jogadores: { color: cores.tintaSuave },
});
