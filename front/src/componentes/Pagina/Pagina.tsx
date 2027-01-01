import { useEffect, useRef, type ReactNode } from 'react';
import { useNavigationType } from 'react-router';
import Cabecalho from '../Cabecalho';
import './Pagina.css';

interface Props {
  titulo: string;
  children: ReactNode;
}

export const Pagina = ({ titulo, children }: Props) => {
  const h1 = useRef<HTMLHeadingElement>(null);
  const navegacao = useNavigationType();

  useEffect(() => {
    document.title = `${titulo} | Football Squad Maker`;
  }, [titulo]);

  // Ao trocar de tela por um link, começa do alto e avisa o leitor de tela.
  useEffect(() => {
    if (navegacao !== 'PUSH') return;
    window.scrollTo(0, 0);
    h1.current?.focus({ preventScroll: true });
  }, [navegacao]);

  return (
    <>
      <Cabecalho />
      <main className="pagina">
        <h1 ref={h1} tabIndex={-1}>
          {titulo}
        </h1>
        {children}
      </main>
    </>
  );
};
