import { useState, useEffect } from 'react';
import Cabecalho from '../Cabecalho';
import {Link } from 'react-router-dom';
import './PaginaMontagem.css';
import api from '../../services/api';

export const PaginaMontagem = () =>{
/*
    const jogadores5 = [
        {
            id: 1,
            nome: 'Messi',
            preco: 5,
            imagem: '/imagens/messi.png'
        },
        {
            id: 2,
            nome: 'C.Ronaldo',
            preco: 5,
            imagem: '/imagens/cr7.png'
        },
        {
            id: 3,
            nome: 'Romário',
            preco: 5,
            imagem: '/imagens/pirlo.png'
        },
        {
            id: 4,
            nome: 'Maldini',
            preco: 5,
            imagem: '/imagens/messi.png'
        }
    ];*/

    const jogadores4 = [
        {
            id: 1,
            nome: 'Messi',
            preco: 5,
            imagem: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRxxGHLJDuRIRKrZA316MGFsi_2i07bQSx55Q&usqp=CAU'
        },
        {
            id: 2,
            nome: 'C.Ronaldo',
            preco: 5,
            imagem: '/imagens/messi.png'
        },
        {
            id: 3,
            nome: 'Romário',
            preco: 5,
            imagem: '/imagens/messi.png'
        },
        {
            id: 4,
            nome: 'Maldini',
            preco: 5,
            imagem: '/imagens/messi.png'
        }
    ];

    const jogadores3 = [
        {
            id: 1,
            nome: 'Messi',
            preco: 5,
            imagem: '/imagens/messi.png'
        },
        {
            id: 2,
            nome: 'C.Ronaldo',
            preco: 5,
            imagem: '/imagens/messi.png'
        },
        {
            id: 3,
            nome: 'Romário',
            preco: 5,
            imagem: '/imagens/messi.png'
        },
        {
            id: 4,
            nome: 'Maldini',
            preco: 5,
            imagem: '/imagens/messi.png'
        }
    ];

    const [jogadores5, setJogadores5] = useState([]);

    const [botaoAtivo, ativarBotao] = useState('0');
    const [botaoAtivo2, ativarBotao2] = useState('0');
    const [botaoAtivo3, ativarBotao3] = useState('0');


    const [jogador5Id, setJogador5Id] = useState(0);
    const [jogador4Id, setJogador4Id] = useState(0);
    const [jogador3Id, setJogador3Id] = useState(0);



    useEffect( () =>{
        

        api.get('jogador/5', {
        }).then(response =>{     

            alert('foiiii')

            setJogadores5(response.data);         
            console.log(response.data)      ;
        });

    }, []);


    function marcarBotao(num_linha, botao_id, jogador_id){
       // alert(id)
      // setStyle('botao-pressionado')

      alert(jogador_id);

        if(num_linha ===1){

            ativarBotao(botao_id);
            setJogador5Id(jogador_id);
        }

        else if(num_linha ===2){
            ativarBotao2(botao_id);
            setJogador4Id(jogador_id);
        }

        else{
            ativarBotao3(botao_id);
            setJogador3Id(jogador_id);
        }

    }


    function salvarSquad(){

        console.log(botaoAtivo, botaoAtivo2, botaoAtivo3);

        console.log(jogador5Id, jogador4Id, jogador3Id);

        const dado = {jogador5Id, jogador4Id, jogador3Id};

        // salvar na api 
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
                            jogadores5.map( jogador=>(

                                

                                <td  key= {jogador.id}>
                                   
                                    <button key={`1_${jogador.id}`} onClick={()=> marcarBotao(1, `1_${jogador.id}`, jogador.id)} style={{  backgroundColor : (botaoAtivo == `1_${jogador.id}`) ? 'red' : 'green'}}>
                                        <img src={jogador.foto} alt="..."/>
                                    </button>

                                   
                                </td>
                            ))
                        }
                    </tr>

                    <tr>

                        <td>
                            <img src='/imagens/4.png' alt="..."/>
                        </td>

                        {
                            jogadores4.map( jogador=>(

                                <td  key= {jogador.id}>
                                   <button key={`2_${jogador.id}`} onClick={()=> marcarBotao(2, `2_${jogador.id}`, jogador.id)} style={{  backgroundColor : (botaoAtivo2 == `2_${jogador.id}`) ? 'red' : 'green'}}>
                                        <img src={jogador.imagem} alt="..."/>
                                    </button>

                                </td>
                            ))
                        }
                    </tr>
                    
                    <tr>
                        <td>
                                <img src='/imagens/4_1.png' alt="..."/>
                            </td>

                            {
                                jogadores3.map( jogador=>(

                                    <td  key= {jogador.id}>
                                        <button key={`3_${jogador.id}`} onClick={()=> marcarBotao(3, `3_${jogador.id}`, jogador.id)} style={{  backgroundColor : (botaoAtivo3 == `3_${jogador.id}`) ? 'red' : 'green'}}>
                                            <img src={jogador.imagem} alt="..."/>
                                        </button>

                                    </td>
                                ))
                            }
                
                    </tr>

                </table>

                <Link className = "squad-link" to = "/squads">
                    <button onClick={salvarSquad}>SALVAR</button>
                </Link>

            </div>
            
        </div>
    );

}