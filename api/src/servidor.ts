import { criarApp } from './app.ts';
import { conectar } from './banco.ts';

const { DATABASE_URL, PASTA_DO_FRONT, PORT = '3050', RENDER } = process.env;
if (!DATABASE_URL) throw new Error('Defina a variável DATABASE_URL.');

const banco = conectar(DATABASE_URL);

// A porta só abre depois das migrations. Se elas falharem, o Render mantém a versão anterior no ar.
await banco.migrate.latest();

const app = criarApp(banco, {
  pastaDoFront: PASTA_DO_FRONT,
  noRender: RENDER === 'true',
});
const servidor = app.listen(Number(PORT), (erro) => {
  if (erro) throw erro;
  console.log(`API na porta ${PORT}`);
});

// Termina os pedidos em andamento antes de sair, por exemplo ao publicar uma versão nova.
process.once('SIGTERM', () => {
  servidor.close(() => void banco.destroy());
  servidor.closeIdleConnections();
});
