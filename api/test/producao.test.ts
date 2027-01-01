import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Knex } from 'knex';
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  test,
} from 'vitest';
import { conectarAoBancoDeTeste, subirApi } from './apoio.ts';

let banco: Knex;
let api: Awaited<ReturnType<typeof subirApi>>;

beforeAll(async () => {
  banco = conectarAoBancoDeTeste();
  await banco.migrate.latest();
});
afterEach(() => api.fechar());
afterAll(() => banco.destroy());

describe('limite de squads por origem', () => {
  let jogadores: number[];

  beforeAll(async () => {
    jogadores = await banco('jogador').where('valor', 1).pluck('id');
  });
  beforeEach(() => banco('squad').delete());

  const salvar = (ip?: string, nome = 'Meu squad') =>
    api.chamar(
      '/api/squads',
      { nome, jogadores },
      ip ? { 'CF-Connecting-IP': ip } : undefined,
    );
  async function salvar20(ip?: string) {
    const respostas = await Promise.all(
      Array.from({ length: 20 }, () => salvar(ip)),
    );
    expect(respostas.map(({ status }) => status)).toEqual(Array(20).fill(201));
  }

  test('recusa o 21º squad, e pedido inválido não conta', async () => {
    api = await subirApi(banco);
    expect((await salvar(undefined, 'ab')).status).toBe(400);
    await salvar20();

    const { status, corpo } = await salvar();

    expect(status).toBe(429);
    expect(corpo.mensagem).toContain('Muitos squads salvos');
    expect(await banco('squad')).toHaveLength(20);
    expect((await api.chamar('/api/jogadores')).status).toBe(200);
  });

  test('21 envios ao mesmo tempo também param em 20', async () => {
    api = await subirApi(banco);
    await Promise.all(Array.from({ length: 21 }, () => salvar()));
    expect(await banco('squad')).toHaveLength(20);
  });

  test('no Render, cada IP tem a sua conta, e um bloco IPv6 conta como um', async () => {
    api = await subirApi(banco, { noRender: true });
    await salvar20('203.0.113.7');
    expect((await salvar('203.0.113.7')).status).toBe(429);
    expect((await salvar('203.0.113.8')).status).toBe(201);

    await salvar20('2001:db8:0:1::1');
    expect((await salvar('2001:db8:0:1::2')).status).toBe(429);
    expect((await salvar('2001:db8:0:2::1')).status).toBe(201);
  });

  test('fora do Render, trocar o cabeçalho não escapa do limite', async () => {
    api = await subirApi(banco);
    await salvar20('203.0.113.7');
    expect((await salvar('203.0.113.8')).status).toBe(429);
  });
});

describe('front no mesmo endereço', () => {
  let pasta: string;

  beforeAll(async () => {
    pasta = await mkdtemp(join(tmpdir(), 'front-'));
    await mkdir(join(pasta, 'assets'));
    await writeFile(join(pasta, 'index.html'), '<title>Squad</title>');
    await writeFile(join(pasta, 'favicon.svg'), '<svg/>');
    await writeFile(join(pasta, 'assets/index-abc.js'), 'let a');
  });
  beforeEach(async () => {
    api = await subirApi(banco, { pastaDoFront: pasta });
  });
  afterAll(() => rm(pasta, { recursive: true }));

  const abrir = (rota: string) => fetch(api.endereco + rota);

  test.each(['/', '/criar-squad', '/squads', '/squads/abcdefghijk', '/nada'])(
    '%s abre a página do React',
    async (rota) => {
      const resposta = await abrir(rota);
      expect(resposta.status).toBe(200);
      expect(await resposta.text()).toContain('<title>Squad</title>');
    },
  );

  test('só a página de um squad pede para não aparecer em buscadores', async () => {
    const robos = async (rota: string) =>
      (await abrir(rota)).headers.get('X-Robots-Tag');
    expect(await robos('/squads/abcdefghijk')).toBe('noindex');
    expect(await robos('/')).toBeNull();
    expect(await robos('/squads')).toBeNull();
  });

  test('o navegador guarda os arquivos com versão no nome, e confere a página', async () => {
    const cache = async (rota: string) =>
      (await abrir(rota)).headers.get('Cache-Control');
    expect(await cache('/assets/index-abc.js')).toContain('immutable');
    expect(await cache('/')).toBe('public, max-age=0');
  });

  test('arquivo que não existe e rota errada da API recebem 404', async () => {
    expect((await abrir('/assets/antigo.js')).status).toBe(404);
    const daApi = await abrir('/api/nada');
    expect(daApi.status).toBe(404);
    expect(await daApi.json()).toEqual({ mensagem: 'Rota não encontrada.' });
  });
});
