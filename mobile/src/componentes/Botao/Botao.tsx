import { Pressable, StyleSheet } from 'react-native';
import { cores } from '../../tema';
import Texto from '../Texto';

interface Props {
  children: string;
  aoTocar: () => void;
  papel?: 'button' | 'link';
  secundario?: boolean;
  /** Menor, para caber no placar. */
  compacto?: boolean;
  desativado?: boolean;
}

export const Botao = ({
  children,
  aoTocar,
  papel = 'button',
  secundario,
  compacto,
  desativado,
}: Props) => (
  <Pressable
    role={papel}
    disabled={desativado}
    onPress={aoTocar}
    style={({ pressed }) => [
      estilos.botao,
      secundario && estilos.secundario,
      compacto && estilos.compacto,
      pressed && (secundario ? estilos.secundarioTocado : estilos.tocado),
      desativado && estilos.desativado,
    ]}
  >
    <Texto
      maxFontSizeMultiplier={compacto ? 1.3 : undefined}
      style={[estilos.texto, desativado && estilos.textoDesativado]}
    >
      {children}
    </Texto>
  </Pressable>
);

const estilos = StyleSheet.create({
  botao: {
    alignSelf: 'flex-start',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderWidth: 2,
    borderColor: cores.tinta,
    borderRadius: 8,
    backgroundColor: cores.amarelo,
  },
  secundario: { backgroundColor: 'transparent' },
  compacto: { paddingVertical: 6, paddingHorizontal: 12 },
  tocado: { backgroundColor: '#ffc400' },
  secundarioTocado: { backgroundColor: cores.papel },
  desativado: { borderColor: cores.linha, backgroundColor: cores.linha },
  texto: { fontWeight: '700', textAlign: 'center' },
  textoDesativado: { color: cores.tintaSuave },
});
