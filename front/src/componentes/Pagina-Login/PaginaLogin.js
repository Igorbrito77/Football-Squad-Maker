import {Link } from 'react-router-dom';
import { BotaoInicial } from '../Botao-Inicial/BotaoInicial';
import Cabecalho from '../Cabecalho';
import './PaginaLogin.css';

export const PaginaLogin = (props) =>{
    return (
        <div className="escolha">
            <Cabecalho/>

            <Link className = "create-squad-link" to = "/criar-squad">
                <BotaoInicial> Monte seu Squad</BotaoInicial>
            </Link>

            <Link className = "squad-link" to = "/squads">
                <BotaoInicial> Squads montados</BotaoInicial>
            </Link>

        </div>
    );
}