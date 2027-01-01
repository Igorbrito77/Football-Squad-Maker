import { Link, NavLink } from 'react-router';
import './Cabecalho.css';

export const Cabecalho = () => (
  <header className="cabecalho">
    <Link className="marca" to="/">
      Squad Maker
    </Link>
    <nav aria-label="Principal">
      <NavLink to="/criar-squad">Montar</NavLink>
      <NavLink to="/squads" end>
        Squads montados
      </NavLink>
    </nav>
  </header>
);
