import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import type { Knex } from 'knex';
import { afterEach, expect, test, vi } from 'vitest';
import { criarApp } from '../src/app.ts';
import { conectar } from '../src/banco.ts';

let banco: Knex;
let servidor: Server;

async function subirApi(url: string) {
  banco = conectar(url);
  servidor = criarApp(banco).listen(0);
  await new Promise((pronto) => servidor.once('listening', pronto));
  return `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
}

afterEach(async () => {
  servidor.close();
  await banco.destroy();
  vi.restoreAllMocks();
});

test('banco recém-criado tem 5 jogadores em cada preço, do mais caro ao mais barato', async () => {
  const { DATABASE_URL_TESTE } = process.env;
  if (!DATABASE_URL_TESTE) throw new Error('Defina DATABASE_URL_TESTE.');
  const api = await subirApi(DATABASE_URL_TESTE);
  await banco.migrate.latest();

  const resposta = await fetch(`${api}/api/jogadores`);
  const corpo = await resposta.json();

  expect(resposta.status).toBe(200);
  expect(corpo).toMatchObject({ orcamento: 10, tamanho: 5 });
  expect(corpo.jogadores.map((j: { valor: number }) => j.valor)).toEqual(
    [5, 4, 3, 2, 1].flatMap((valor) => Array(5).fill(valor)),
  );
  expect(corpo.jogadores[0]).toEqual({
    id: expect.any(Number),
    nome: 'Messi',
    valor: 5,
  });
});

test('sem banco, responde 500 sem mostrar o detalhe do erro', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});
  const api = await subirApi('postgres://squad:segredo@127.0.0.1:1/squad');

  const resposta = await fetch(`${api}/api/jogadores`);

  expect(resposta.status).toBe(500);
  expect(await resposta.json()).toEqual({
    mensagem: 'Erro inesperado. Tente de novo.',
  });
  expect(log).toHaveBeenCalledOnce();
});
