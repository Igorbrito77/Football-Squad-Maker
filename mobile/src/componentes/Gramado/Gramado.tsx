import { StyleSheet, View, type ViewProps } from 'react-native';
import Svg, { Circle, Line, Rect } from 'react-native-svg';
import { cores } from '../../tema';

const LARGURA_DA_FAIXA = 60;
const FAIXAS = 12; // o bastante para a tela mais larga; o que passar é cortado

interface Props extends ViewProps {
  /** Desenha a linha do meio e o círculo central. */
  comLinhas?: boolean;
}

/** Fundo listrado. O React Native não tem o degradê repetido do CSS, então as faixas são um desenho atrás do conteúdo. */
export const Gramado = ({
  comLinhas = false,
  style,
  children,
  ...resto
}: Props) => (
  <View style={[estilos.gramado, style]} {...resto}>
    <View style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%" aria-hidden>
        {Array.from({ length: FAIXAS }, (_, i) => (
          <Rect
            key={i}
            x={i * 2 * LARGURA_DA_FAIXA}
            width={LARGURA_DA_FAIXA}
            height="100%"
            fill={cores.campo}
          />
        ))}
        {comLinhas && (
          <>
            <Line
              x1="50%"
              y1="0%"
              x2="50%"
              y2="100%"
              stroke={cores.branco}
              strokeWidth={3}
            />
            <Circle
              cx="50%"
              cy="50%"
              r={80}
              fill="none"
              stroke={cores.branco}
              strokeWidth={3}
            />
          </>
        )}
      </Svg>
    </View>
    {children}
  </View>
);

const estilos = StyleSheet.create({
  gramado: {
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: cores.branco,
    borderRadius: 10,
    backgroundColor: cores.campoClaro,
  },
});
