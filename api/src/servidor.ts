import { criarApp } from './app.ts';
import { conectar } from './banco.ts';

const { DATABASE_URL, PORT = '3050' } = process.env;
if (!DATABASE_URL) throw new Error('Defina a variável DATABASE_URL.');

const banco = conectar(DATABASE_URL);
await banco.migrate.latest();

criarApp(banco).listen(Number(PORT), (erro) => {
  if (erro) throw erro;
  console.log(`API na porta ${PORT}`);
});
