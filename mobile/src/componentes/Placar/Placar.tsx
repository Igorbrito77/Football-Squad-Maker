import { Pressable, StyleSheet, View } from 'react-native';
import type { Jogador } from '../../services/api';
import { cores, fontes } from '../../tema';
import Botao from '../Botao';
import Camisa from '../Camisa';
import Gramado from '../Gramado';
import Texto from '../Texto';

// O placar ocupa parte da tela o tempo todo, então a fonte aumentada do sistema cresce menos aqui.
const AUMENTO_MAXIMO = 1.3;

interface Props {
  escolhidos: Jogador[];
  tamanho: number;
  saldo: number;
  maximo: number;
  aoTirar: (id: number) => void;
  aoCompletar: () => void;
}

/** Vagas, saldo e preço máximo da próxima escolha. Fica fixo no alto enquanto a pessoa percorre os jogadores. */
export const Placar = ({
  escolhidos,
  tamanho,
  saldo,
  maximo,
  aoTirar,
  aoCompletar,
}: Props) => {
  const vagas = tamanho - escolhidos.length;

  return (
    <Gramado style={estilos.placar} testID="placar">
      <View style={estilos.vagas}>
        {Array.from({ length: tamanho }, (_, i) => {
          const jogador = escolhidos[i];
          return jogador ? (
            <Pressable
              key={jogador.id}
              role="button"
              aria-label={`Tirar ${jogador.nome}`}
              onPress={() => aoTirar(jogador.id)}
              style={({ pressed }) => [estilos.vaga, pressed && estilos.tocada]}
            >
              <Camisa valor={jogador.valor} tamanho={44} />
              <NomeDaVaga>{jogador.nome}</NomeDaVaga>
            </Pressable>
          ) : (
            <View key={`vaga-${i}`} style={estilos.vaga}>
              <Camisa tamanho={44} />
              <NomeDaVaga>Vaga</NomeDaVaga>
            </View>
          );
        })}
      </View>

      <View style={estilos.numeros}>
        <View accessible aria-live="polite" style={estilos.textos}>
          <Texto style={estilos.saldo} maxFontSizeMultiplier={AUMENTO_MAXIMO}>
            Saldo{' '}
            <Texto style={estilos.valor} maxFontSizeMultiplier={AUMENTO_MAXIMO}>
              R$ {saldo}
            </Texto>
          </Texto>
          <Texto style={estilos.branco} maxFontSizeMultiplier={AUMENTO_MAXIMO}>
            {vagas > 0
              ? `Próximo jogador: até R$ ${maximo}`
              : 'Squad completo!'}
          </Texto>
        </View>
        {vagas === 0 && (
          <Botao compacto aoTocar={aoCompletar}>
            Dar um nome
          </Botao>
        )}
      </View>
    </Gramado>
  );
};

const NomeDaVaga = ({ children }: { children: string }) => (
  <Texto
    style={estilos.nome}
    numberOfLines={1}
    maxFontSizeMultiplier={AUMENTO_MAXIMO}
  >
    {children}
  </Texto>
);

const estilos = StyleSheet.create({
  placar: {
    gap: 8,
    padding: 8,
    boxShadow: '0 4px 16px rgba(16, 36, 26, 0.3)',
  },
  vagas: { flexDirection: 'row', gap: 4 },
  vaga: { flex: 1, alignItems: 'center' },
  tocada: { opacity: 0.6 },
  nome: { color: cores.branco, fontSize: 13, lineHeight: 20 },
  numeros: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  textos: { flexShrink: 1 },
  branco: { color: cores.branco },
  saldo: {
    color: cores.branco,
    fontFamily: fontes.tituloLeve,
    fontSize: 20,
    lineHeight: 30,
  },
  valor: {
    color: cores.amarelo,
    fontFamily: fontes.titulo,
    fontSize: 26,
    lineHeight: 30,
  },
});
