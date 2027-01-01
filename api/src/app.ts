import express, { type ErrorRequestHandler } from 'express';
import type { Knex } from 'knex';
import { entregarFront } from './front.ts';
import { limitarSquads } from './limite.ts';
import {
  conferirSquad,
  ORCAMENTO,
  SquadInvalido,
  TAMANHO_DO_NOME,
  TAMANHO_SQUAD,
} from './regras.ts';
import { buscarSquads, listarJogadores, salvarSquad } from './squads.ts';

const MAXIMO_DE_CODIGOS = 20;

const tratarErro: ErrorRequestHandler = (erro, _req, res, next) => {
  if (res.headersSent) return next(erro);

  if (erro instanceof SquadInvalido) {
    return res.status(400).json({ mensagem: erro.message });
  }
  // Recusas do próprio Express, como JSON malformado ou grande demais.
  if (erro.status >= 400 && erro.status < 500) {
    return res.status(erro.status).json({ mensagem: 'Pedido inválido.' });
  }

  // O detalhe fica só no log: a resposta não pode expor dados do banco (RN20).
  console.error(erro);
  res.status(500).json({ mensagem: 'Erro inesperado. Tente de novo.' });
};

interface Opcoes {
  /** Pasta do front compilado. Sem ela, só a API responde. */
  pastaDoFront?: string;
  noRender?: boolean;
}

export function criarApp(
  banco: Knex,
  { pastaDoFront, noRender = false }: Opcoes = {},
) {
  const app = express();
  app.disable('x-powered-by');

  app.get('/api/jogadores', async (_req, res) => {
    res.json({
      orcamento: ORCAMENTO,
      tamanho: TAMANHO_SQUAD,
      nome: TAMANHO_DO_NOME,
      jogadores: await listarJogadores(banco),
    });
  });

  app.post(
    '/api/squads',
    limitarSquads({ noRender }),
    express.json({ limit: '10kb' }),
    async (req, res) => {
      const squad = conferirSquad(req.body, await listarJogadores(banco));
      res.status(201).json({ codigo: await salvarSquad(banco, squad) });
    },
  );

  // Só devolve squads de quem já tem o código: não existe lista pública (RN12).
  app.get('/api/squads', async (req, res) => {
    const { codigos = '' } = req.query;
    const lista = typeof codigos === 'string' ? codigos.split(',') : [];
    if (lista.length > MAXIMO_DE_CODIGOS) {
      res.status(400).json({
        mensagem: `Informe no máximo ${MAXIMO_DE_CODIGOS} códigos.`,
      });
      return;
    }
    res.json(await buscarSquads(banco, lista));
  });

  app.get('/api/squads/:codigo', async (req, res) => {
    const [squad] = await buscarSquads(banco, [req.params.codigo]);
    if (!squad) {
      res.status(404).json({ mensagem: 'Squad não encontrado.' });
      return;
    }
    res.json(squad);
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ mensagem: 'Rota não encontrada.' });
  });

  if (pastaDoFront) app.use(entregarFront(pastaDoFront));

  app.use(tratarErro);

  return app;
}
