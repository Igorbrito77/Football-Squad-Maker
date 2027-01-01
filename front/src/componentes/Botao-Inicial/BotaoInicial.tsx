import type { ReactNode } from 'react';
import { Link } from 'react-router';
import './BotaoInicial.css';

interface Props {
  para: string;
  children: ReactNode;
}

export const BotaoInicial = ({ para, children }: Props) => (
  <Link className="botao" to={para}>
    {children}
  </Link>
);
