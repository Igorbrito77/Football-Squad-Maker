import express, { type ErrorRequestHandler } from 'express';
import type { Knex } from 'knex';
import { ORCAMENTO, TAMANHO_SQUAD } from './regras.ts';

// O detalhe do erro fica só no log: a resposta não pode expor dados do banco.
const tratarErro: ErrorRequestHandler = (erro, _req, res, next) => {
  console.error(erro);
  if (res.headersSent) return next(erro);
  res.status(500).json({ mensagem: 'Erro inesperado. Tente de novo.' });
};

export function criarApp(banco: Knex) {
  const app = express();
  app.disable('x-powered-by');

  app.get('/api/jogadores', async (_req, res) => {
    const jogadores = await banco('jogador')
      .select('id', 'nome', 'valor')
      .orderBy([{ column: 'valor', order: 'desc' }, { column: 'id' }]);

    res.json({ orcamento: ORCAMENTO, tamanho: TAMANHO_SQUAD, jogadores });
  });

  app.use(tratarErro);

  return app;
}
