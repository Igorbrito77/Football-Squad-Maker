import { join } from 'node:path';
import { Router, static as arquivos } from 'express';

/** Entrega o front já compilado, no mesmo endereço da API (RN17). Só é usado na imagem de produção. */
export function entregarFront(pasta: string) {
  const rotas = Router();

  // O nome destes arquivos muda a cada versão, então o navegador pode guardá-los por um ano.
  rotas.use(
    '/assets',
    arquivos(join(pasta, 'assets'), {
      immutable: true,
      maxAge: '1y',
      fallthrough: false,
    }),
  );
  rotas.use(arquivos(pasta, { index: false }));

  // Quem tem o link vê o squad, mas ele não aparece em buscadores (RN19).
  rotas.get('/squads/:codigo', (_req, res, next) => {
    res.set('X-Robots-Tag', 'noindex');
    next();
  });

  // As telas são do React: qualquer endereço recebe a mesma página.
  rotas.get('/{*tela}', (_req, res) => {
    res.sendFile('index.html', { root: pasta });
  });

  return rotas;
}
