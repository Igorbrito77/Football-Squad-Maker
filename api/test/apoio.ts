import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import type { Knex } from 'knex';
import { criarApp } from '../src/app.ts';
import { conectar } from '../src/banco.ts';

export function conectarAoBancoDeTeste() {
  const { DATABASE_URL_TESTE } = process.env;
  if (!DATABASE_URL_TESTE) throw new Error('Defina DATABASE_URL_TESTE.');
  return conectar(DATABASE_URL_TESTE);
}

/** Sobe a API em uma porta livre e devolve como chamá-la e como encerrá-la. */
export async function subirApi(banco: Knex) {
  const servidor: Server = criarApp(banco).listen(0);
  await new Promise((pronto) => servidor.once('listening', pronto));
  const { port } = servidor.address() as AddressInfo;

  return {
    async chamar(rota: string, corpo?: unknown) {
      const resposta = await fetch(
        `http://127.0.0.1:${port}${rota}`,
        corpo === undefined
          ? undefined
          : {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: typeof corpo === 'string' ? corpo : JSON.stringify(corpo),
            },
      );
      return { status: resposta.status, corpo: await resposta.json() };
    },
    fechar: () => servidor.close(),
  };
}
