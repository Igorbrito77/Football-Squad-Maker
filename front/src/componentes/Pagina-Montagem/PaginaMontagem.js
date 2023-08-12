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

    const [style, setStyle] = useState('button');

    function marcarBotao(){
       // alert(id)
        setStyle('botao-pressionado')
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
                                    
                                    <button className ="button" key={jogador.id} onClick={()=> marcarBotao()}>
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
                                    <button className = "button" /* onClick={()=> handleProduct(jogador.id)}*/>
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
                                        <button className = "button" /* onClick={()=> handleProduct(jogador.id)}*/>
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