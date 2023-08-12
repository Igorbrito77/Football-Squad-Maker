import './BotaoInicial.css';

export const BotaoInicial = (props) => {

    return (
        <button className='botao'>
            {props.children}
        </button>
    );
} 