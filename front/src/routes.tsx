import { BrowserRouter, Route, Routes } from 'react-router';
import PaginaInicial from './componentes/Pagina-Inicial';
import PaginaMontagem from './componentes/Pagina-Montagem';
import PaginaNaoEncontrada from './componentes/Pagina-Nao-Encontrada';
import PaginaSquad from './componentes/Pagina-Squad';
import PaginaSquads from './componentes/Pagina-Squads';

export default function Rotas() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PaginaInicial />} />
        <Route path="/criar-squad" element={<PaginaMontagem />} />
        <Route path="/squads" element={<PaginaSquads />} />
        <Route path="/squads/:codigo" element={<PaginaSquad />} />
        <Route path="*" element={<PaginaNaoEncontrada />} />
      </Routes>
    </BrowserRouter>
  );
}
