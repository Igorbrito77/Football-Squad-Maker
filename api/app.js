const express = require('express')
const cors = require('cors');
const knex = require('./config/conexao').knex

const app = express();
app.use(cors());


app.use(express.static("."));


app.get("/",  async (req,res)=>{

    try{
        
        const dados = await knex.select('*').from('public.jogador');
        res.json(dados);
    }   
    catch(err){
        console.log(err);
        res.json(err)
    }

    
});


app.get("/jogador/:valor",  async (req,res)=>{

    try{
        
        const valor = req.params.valor;

        const dados = await knex.select('*').from('public.jogador').where('valor', valor);
        res.json(dados);
    }   
    catch(err){
        console.log(err);
        res.json(err)
    }

    
});


/*
app.get("/novo",  async (req,res)=>{

    try{
        
        const aluno_novo = {id: 6, nome: 'Aluno novo'}
        await knex.insert(aluno_novo).into('public.aluno');
        res.json({mensagem: 'Aluno cadastrado com sucesso!'});
    }   
    catch(err){
        console.log(err);
        res.json(err)
    }

    
})*/


app.listen("3050", ()=>{
    console.log("Server is listening on port 3050")
})