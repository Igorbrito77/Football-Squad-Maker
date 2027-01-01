import { StyleSheet, Text, type TextProps } from 'react-native';
import { cores, fontes } from '../../tema';

// Títulos já são grandes: com a fonte do sistema no máximo, palavras compridas não caberiam na linha.
const AUMENTO_DOS_TITULOS = 1.5;

interface Props extends TextProps {
  /** `titulo` e `subtitulo` também avisam o leitor de tela. */
  tipo?: 'corpo' | 'titulo' | 'subtitulo';
}

/** No React Native, um texto não herda a cor nem a fonte da View de fora. Esta é a base de todos. */
export const Texto = ({ tipo = 'corpo', style, ...resto }: Props) => (
  <Text
    role={tipo === 'corpo' ? undefined : 'heading'}
    maxFontSizeMultiplier={tipo === 'corpo' ? undefined : AUMENTO_DOS_TITULOS}
    style={[estilos.corpo, tipo !== 'corpo' && estilos[tipo], style]}
    {...resto}
  />
);

const estilos = StyleSheet.create({
  corpo: { color: cores.tinta, fontSize: 16, lineHeight: 24 },
  titulo: { fontFamily: fontes.titulo, fontSize: 34, lineHeight: 38 },
  subtitulo: { fontFamily: fontes.titulo, fontSize: 30, lineHeight: 34 },
});
