import type { ReactNode } from 'react';
import { Link } from 'react-router';
import './BotaoInicial.css';

interface Props {
  para: string;
  secundario?: boolean;
  children: ReactNode;
}

export const BotaoInicial = ({ para, secundario, children }: Props) => (
  <Link className={secundario ? 'botao botao-secundario' : 'botao'} to={para}>
    {children}
  </Link>
);
