import { BrowserRouter, Route, Routes } from 'react-router';
import PaginaLogin from './componentes/Pagina-Login';
import PaginaMontagem from './componentes/Pagina-Montagem';
import PaginaSquad from './componentes/Pagina-Squad';

export default function Rotas() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PaginaLogin />} />
        <Route path="/criar-squad" element={<PaginaMontagem />} />
        <Route path="/squads" element={<PaginaSquad />} />
      </Routes>
    </BrowserRouter>
  );
}
