import { useWindowDimensions } from 'react-native';

// Cabe "Pernambucano", a palavra mais larga entre os nomes, com a fonte no tamanho normal.
const LARGURA_MINIMA = 128;

/**
 * Largura de cada item de uma grade. `ocupado` é o que as margens tiram da largura da tela.
 * Com a fonte do sistema aumentada, cabem menos colunas, e os nomes não são cortados.
 */
export function useColunas({
  ocupado,
  espaco = 0,
}: {
  ocupado: number;
  espaco?: number;
}) {
  const { width, fontScale } = useWindowDimensions();
  const util = width - ocupado;
  const colunas = Math.max(
    1,
    Math.floor((util + espaco) / (LARGURA_MINIMA * fontScale + espaco)),
  );
  return Math.floor((util - espaco * (colunas - 1)) / colunas);
}
