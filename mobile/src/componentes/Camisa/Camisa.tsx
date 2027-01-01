import Svg, { Path, Text } from 'react-native-svg';
import { cores, fontes } from '../../tema';

const CONTORNO =
  'M22 6 8 12 2 27l11 4 2-3v30h34V28l2 3 11-4-6-15-14-6c-3 6-17 6-20 0Z';

const BRANCA = { camisa: '#f3f5f4', numero: cores.tinta };
const CORES: Record<number, typeof BRANCA> = {
  5: { camisa: '#ffd23f', numero: cores.tinta },
  4: { camisa: '#1f4fd8', numero: '#fff' },
  3: { camisa: '#c8322b', numero: '#fff' },
  2: { camisa: '#6b3fa0', numero: '#fff' },
};

interface Props {
  valor?: number;
  tamanho?: number;
}

/** Cada preço tem uma cor, e o número da camisa é o próprio preço. Sem preço, desenha uma vaga. */
export const Camisa = ({ valor, tamanho = 64 }: Props) => {
  const { camisa, numero } = (valor && CORES[valor]) || BRANCA;

  return (
    <Svg width={tamanho} height={tamanho} viewBox="0 0 64 64" aria-hidden>
      <Path
        d={CONTORNO}
        fill={valor ? camisa : 'none'}
        stroke={valor ? cores.noite : cores.branco}
        strokeWidth={2}
        strokeLinejoin="round"
        strokeDasharray={valor ? undefined : [5, 4]}
      />
      {!!valor && (
        <Text
          x={32}
          y={47}
          textAnchor="middle"
          fill={numero}
          fontFamily={fontes.titulo}
          fontSize={28}
        >
          {valor}
        </Text>
      )}
    </Svg>
  );
};
