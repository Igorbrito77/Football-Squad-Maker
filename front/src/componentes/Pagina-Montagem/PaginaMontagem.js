import { useState } from 'react';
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
            id: 2,
            nome: 'C.Ronaldo',
            preco: 5,
            imagem: '/imagens/messi_resized.webp'
        },
        {
            id: 3,
            nome: 'Romário',
            preco: 5,
            imagem: '/imagens/messi_resized.webp'
        },
        {
            id: 4,
            nome: 'Maldini',
            preco: 5,
            imagem: '/imagens/messi_resized.webp'
        }/*,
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
        }*/
    
    ];

    const [style, setStyle] = useState('botao-pressionado');
    const [botaoAtivo, ativarBotao] = useState('0');
    const [botaoAtivo2, ativarBotao2] = useState('0');
    const [botaoAtivo3, ativarBotao3] = useState('0');


    function marcarBotao( botao_id){
       // alert(id)
      // setStyle('botao-pressionado')
        ativarBotao(botao_id);
    }

    return (
        <div>
            <Cabecalho/>

            <div className = "montagem-squad-container">
            
                <h1>Monte seu Squad com R$10</h1>

                <table border="1" className='tabela'>

                    <tr>
                            
                        <td>
                            <img src='/imagens/10.png' alt="..."/>
                        </td>

                        {
                            jogadores.map( jogador=>(

                                

                                <td  key= {jogador.id}>
                                   
                                    <button key={`1_${jogador.id}`} onClick={()=> marcarBotao(`1_${jogador.id}`)} style={{  backgroundColor : (botaoAtivo == `1_${jogador.id}`) ? 'red' : 'green'}}>
                                        <img src={jogador.imagem} alt="..."/>
                                    </button>

                                   
                                </td>
                            ))
                        }
                    </tr>

                    <tr>

                        <td>
                            <img src='/imagens/10.png' alt="..."/>
                        </td>

                        {
                            jogadores.map( jogador=>(

                                <td  key= {jogador.id}>
                                   <button key={`2_${jogador.id}`} onClick={()=> marcarBotao(`2_${jogador.id}`)} style={{  backgroundColor : (botaoAtivo == `2_${jogador.id}`) ? 'red' : 'green'}}>
                                        <img src={jogador.imagem} alt="..."/>
                                    </button>

                                </td>
                            ))
                        }
                    </tr>
                    
                    <tr>
                        <td>
                                <img src='/imagens/10.png' alt="..."/>
                            </td>

                            {
                                jogadores.map( jogador=>(

                                    <td  key= {jogador.id}>
                                        <button key={`3_${jogador.id}`} onClick={()=> marcarBotao(`3_${jogador.id}`)} style={{  backgroundColor : (botaoAtivo == `3_${jogador.id}`) ? 'red' : 'green'}}>
                                            <img src={jogador.imagem} alt="..."/>
                                        </button>

                                    </td>
                                ))
                            }
                
                    </tr>

                </table>

            </div>
            
        </div>
    );

}