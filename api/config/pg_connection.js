/**
 * Utilidade para facilitar criação de URL
 * para de conexão com PostgreSQL utilizando
 * os dados de configuração do .env
 * --
 * @author Isabel Sales
 */

'use strict';

// let urlConexao = `postgres://${process.env.BD_USUARIO}:${process.env.BD_SENHA}@${process.env.BD_HOST}:${process.env.BD_PORTA}/${process.env.BD_NOME}?application_name=${process.env.BD_APLICACAO_NOME}`;

//const urlConexao = `postgres://postgres:password@banco_prod/postgres`;

const urlConexao = `postgres://postgres:postgres@localhost:5432/football_squad`;



module.exports = urlConexao;

