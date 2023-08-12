import Cabecalho from '../Cabecalho';
import './PaginaMontagem.css';

export const PaginaMontagem = () =>{

    //const jogadores = ['Messi', 'C.Ronaldo', 'Romário', 'Neymar', 'Maldini'];

    const jogadores = [
        {
            id: 1,
            nome: 'Messi',
            preco: 5,
            imagem: '/imagens/messi_resized.webp'
        },
        {
            id: 1,
            nome: 'C.Ronaldo',
            preco: 5,
            imagem: '/imagens/messi_resized.webp'
        },
        {
            id: 1,
            nome: 'Romário',
            preco: 5,
            imagem: '/imagens/messi_resized.webp'
        },
        {
            id: 1,
            nome: 'Maldini',
            preco: 5,
            imagem: '/imagens/messi_resized.webp'
        },
        {
            id: 1,
            nome: 'Messi',
            preco: 5,
            imagem: '/imagens/messi_resized.webp'
        },
        {
            id: 1,
            nome: 'C.Ronaldo',
            preco: 5,
            imagem: '/imagens/messi_resized.webp'
        },
        {
            id: 1,
            nome: 'Romário',
            preco: 5,
            imagem: '/imagens/messi_resized.webp'
        },
        {
            id: 1,
            nome: 'Maldini',
            preco: 5,
            imagem: '/imagens/messi_resized.webp'
        }
    
    ];


    return (
        <div>
            <Cabecalho/>

            <div className = "montagem-squad-container">
            
            <h1>Monte seu Squad com R$10</h1>

            <ul>
            {  jogadores.map(jogador =>(

                    <li key= {jogador.id}>

                        <button className = "button" /* onClick={()=> handleProduct(jogador.id)}*/>
                                
                        <img src={jogador.imagem} alt="O banner principal da página do Organo"/>
                    
                            <p>{jogador.nome}</p>
                                                
                            {/* <strong>{Intl.NumberFormat('pt-BR', {style : 'currency', currency: 'BRL'}).format(jogador.preco)}</strong> */}
                            <strong>R$ {jogador.preco}</strong>
                        
                        </button>

                    </li>   
            ))}                    
            </ul>

        </div>
            
        </div>
    );

}