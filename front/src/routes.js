import React from 'react';
import {BrowserRouter, Route, Routes} from 'react-router-dom'
import Switch from "react-switch";

import App from './App';
import { PaginaLogin } from './componentes/Pagina-Login/PaginaLogin';
import { PaginaSquad } from './componentes/Pagina-Squad/PaginaSquad';


export default function Rotas(){
     return(
        <BrowserRouter>
            <Routes>
                <Route path ='/' element={<PaginaLogin/>}/>    
                <Route path ='/squads' element={<PaginaSquad/>}/>           
       
     
            </Routes>
        </BrowserRouter>
     );

                    /* <Route path ='/'  exact component = {App}/>              */  

}
