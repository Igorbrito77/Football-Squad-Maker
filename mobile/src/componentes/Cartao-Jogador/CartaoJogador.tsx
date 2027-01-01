import { Pressable, StyleSheet, View } from 'react-native';
import type { Jogador } from '../../services/api';
import { cores } from '../../tema';
import Camisa from '../Camisa';
import Texto from '../Texto';

interface Props {
  jogador: Jogador;
  largura: number;
  escolhido: boolean;
  bloqueado: boolean;
  aoTocar: () => void;
}

export const CartaoJogador = ({
  jogador: { nome, valor },
  largura,
  escolhido,
  bloqueado,
  aoTocar,
}: Props) => {
  const situacao = escolhido ? 'No squad' : bloqueado ? 'Bloqueado' : '';

  return (
    <Pressable
      role="button"
      aria-label={[nome, `R$ ${valor}`, situacao].filter(Boolean).join(', ')}
      aria-selected={escolhido}
      disabled={bloqueado}
      onPress={aoTocar}
      style={({ pressed }) => [
        estilos.cartao,
        { width: largura },
        pressed && estilos.tocado,
        escolhido && estilos.escolhido,
        bloqueado && estilos.bloqueado,
      ]}
    >
      <Texto style={[estilos.situacao, bloqueado && estilos.suave]}>
        {escolhido ? `✓ ${situacao}` : situacao}
      </Texto>
      <View style={bloqueado && estilos.camisaBloqueada}>
        <Camisa valor={valor} />
      </View>
      <Texto style={[estilos.nome, bloqueado && estilos.suave]}>{nome}</Texto>
      <Texto style={estilos.suave}>R$ {valor}</Texto>
    </Pressable>
  );
};

const estilos = StyleSheet.create({
  cartao: {
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderWidth: 2,
    borderColor: cores.linha,
    borderRadius: 10,
    backgroundColor: cores.papel,
  },
  tocado: { borderColor: cores.tinta },
  // A borda mais grossa sai do espaço interno, para o cartão não mudar de tamanho.
  escolhido: {
    paddingVertical: 6,
    paddingHorizontal: 2,
    borderWidth: 4,
    borderColor: cores.campo,
    backgroundColor: '#e0f1e6',
  },
  bloqueado: { borderStyle: 'dashed', backgroundColor: 'transparent' },
  camisaBloqueada: { opacity: 0.35 },
  situacao: { fontSize: 13, lineHeight: 20, fontWeight: '700' },
  nome: {
    marginTop: 8,
    fontWeight: '700',
    lineHeight: 20,
    textAlign: 'center',
  },
  suave: { color: cores.tintaSuave },
});
