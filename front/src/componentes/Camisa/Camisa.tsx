import './Camisa.css';

const CONTORNO =
  'M22 6 8 12 2 27l11 4 2-3v30h34V28l2 3 11-4-6-15-14-6c-3 6-17 6-20 0Z';

/** Cada preço tem uma cor, e o número da camisa é o próprio preço. Sem preço, desenha uma vaga. */
export const Camisa = ({ valor }: { valor?: number }) => (
  <svg
    className={`camisa camisa-${valor ?? 'vaga'}`}
    viewBox="0 0 64 64"
    aria-hidden="true"
  >
    <path d={CONTORNO} />
    {valor && (
      <text x="32" y="47" textAnchor="middle">
        {valor}
      </text>
    )}
  </svg>
);
