import type { Knex } from 'knex';
import { afterAll, beforeAll, beforeEach, expect, test, vi } from 'vitest';
import { conectar } from '../src/banco.ts';
import { conectarAoBancoDeTeste, subirApi } from './apoio.ts';

let banco: Knex;
let api: Awaited<ReturnType<typeof subirApi>>;
let id: Record<string, number>;

beforeAll(async () => {
  banco = conectarAoBancoDeTeste();
  await banco.migrate.latest();
  const jogadores = await banco('jogador').select('id', 'nome');
  id = Object.fromEntries(jogadores.map((j) => [j.nome, j.id]));
});

beforeEach(async () => {
  await banco('squad').delete();
  api = await subirApi(banco);
  return () => api.fechar();
});

afterAll(() => banco.destroy());

const ids = (...nomes: string[]) => nomes.map((nome) => id[nome]);
const comMessi = () => ids('Messi', 'Hulk', 'Vampeta', 'Obina', 'Loco Abreu'); // R$ 10
const baratos = () =>
  ids('Vampeta', 'Obina', 'Loco Abreu', 'Túlio Maravilha', 'Aloísio Chulapa');

async function salvar(nome: string, jogadores = baratos()) {
  const { corpo } = await api.chamar('/api/squads', { nome, jogadores });
  return corpo.codigo as string;
}

test('o banco recém-criado tem 5 jogadores em cada preço, do mais caro ao mais barato', async () => {
  const { status, corpo } = await api.chamar('/api/jogadores');

  expect(status).toBe(200);
  expect(corpo).toMatchObject({
    orcamento: 10,
    tamanho: 5,
    nome: { minimo: 3, maximo: 30 },
  });
  expect(corpo.jogadores.map((j: { valor: number }) => j.valor)).toEqual(
    [5, 4, 3, 2, 1].flatMap((valor) => Array(5).fill(valor)),
  );
  expect(corpo.jogadores[0]).toEqual({ id: id.Messi, nome: 'Messi', valor: 5 });
});

test('salva um squad e o devolve pelo código, com o total calculado pelo banco', async () => {
  const salvo = await api.chamar('/api/squads', {
    nome: '  Squad do Igor ',
    jogadores: comMessi(),
  });

  expect(salvo.status).toBe(201);
  expect(salvo.corpo.codigo).toMatch(/^[\w-]{11}$/);

  const { status, corpo } = await api.chamar(
    `/api/squads/${salvo.corpo.codigo}`,
  );
  expect(status).toBe(200);
  expect(corpo).toMatchObject({
    codigo: salvo.corpo.codigo,
    nome: 'Squad do Igor',
    total: 10,
  });
  expect(corpo.jogadores.map((j: { nome: string }) => j.nome)).toEqual([
    'Messi',
    'Hulk',
    'Loco Abreu',
    'Vampeta',
    'Obina',
  ]);
});

test.each([
  ['4 jogadores', () => baratos().slice(1), 'precisa ter 5'],
  ['6 jogadores', () => [...baratos(), id.Hulk], 'precisa ter 5'],
  ['repetido', () => [...baratos().slice(1), id.Obina], 'repetido'],
  ['inexistente', () => [...baratos().slice(1), 999999], 'não existe'],
  [
    'R$ 11',
    () => ids('Messi', 'Drogba', 'Vampeta', 'Obina', 'Loco Abreu'),
    'custa R$ 11',
  ],
])('recusa squad com %s e não grava nada', async (_caso, jogadores, motivo) => {
  const { status, corpo } = await api.chamar('/api/squads', {
    nome: 'Meu squad',
    jogadores: jogadores(),
  });

  expect(status).toBe(400);
  expect(corpo.mensagem).toContain(motivo);
  expect(await banco('squad')).toEqual([]);
});

test('recusa nome curto e não grava nada', async () => {
  const { status, corpo } = await api.chamar('/api/squads', {
    nome: 'ab',
    jogadores: baratos(),
  });

  expect(status).toBe(400);
  expect(corpo.mensagem).toContain('de 3 a 30 caracteres');
  expect(await banco('squad')).toEqual([]);
});

test('ignora preços informados por quem chama', async () => {
  const caros = ids('Messi', 'Drogba', 'Vampeta', 'Obina', 'Loco Abreu');

  const porFora = await api.chamar('/api/squads', {
    nome: 'Preço forjado',
    jogadores: caros,
    total: 5,
    valores: [1, 1, 1, 1, 1],
  });
  const porDentro = await api.chamar('/api/squads', {
    nome: 'Preço forjado',
    jogadores: caros.map((jogador) => ({ id: jogador, valor: 1 })),
  });

  expect(porFora.status).toBe(400);
  expect(porFora.corpo.mensagem).toContain('custa R$ 11');
  expect(porDentro.status).toBe(400);
  expect(await banco('squad')).toEqual([]);
});

test('se gravar os jogadores falhar, o squad também não fica gravado', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  await banco.raw(
    'alter table squad_jogador add constraint falha check (jogador_id < 0) not valid',
  );
  try {
    const { status } = await api.chamar('/api/squads', {
      nome: 'Meu squad',
      jogadores: baratos(),
    });
    expect(status).toBe(500);
    expect(await banco('squad')).toEqual([]);
  } finally {
    await banco.raw('alter table squad_jogador drop constraint falha');
    vi.restoreAllMocks();
  }
});

test('devolve os squads dos códigos pedidos, do mais novo para o mais antigo', async () => {
  const primeiro = await salvar('Primeiro');
  const segundo = await salvar('Segundo');
  await salvar('De outra pessoa');

  const { corpo } = await api.chamar(
    `/api/squads?codigos=${primeiro},naoexiste00,${segundo}`,
  );

  expect(corpo.map((s: { nome: string }) => s.nome)).toEqual([
    'Segundo',
    'Primeiro',
  ]);
  expect(corpo[0].jogadores).toHaveLength(5);
});

test('sem código, não devolve nenhum squad', async () => {
  await salvar('De outra pessoa');

  for (const busca of [
    '',
    '?codigos=',
    '?codigos=,,',
    '?codigos=%25',
    '?codigos[]=a',
  ]) {
    const { status, corpo } = await api.chamar(`/api/squads${busca}`);
    expect([busca, status, corpo]).toEqual([busca, 200, []]);
  }
});

test('recusa mais de 20 códigos de uma vez', async () => {
  const codigos = Array(21).fill('naoexiste00').join(',');
  const { status } = await api.chamar(`/api/squads?codigos=${codigos}`);
  expect(status).toBe(400);
});

test.each(['naoexiste00', '1', "'or'1'='1", '%00'])(
  'código %s recebe 404',
  async (codigo) => {
    const { status, corpo } = await api.chamar(`/api/squads/${codigo}`);
    expect(status).toBe(404);
    expect(corpo).toEqual({ mensagem: 'Squad não encontrado.' });
  },
);

test.each([
  ['JSON quebrado', '{"nome":', 400],
  ['pedido grande demais', JSON.stringify({ nome: 'a'.repeat(20_000) }), 413],
])('%s é recusado sem detalhe técnico', async (_caso, pedido, esperado) => {
  const { status, corpo } = await api.chamar('/api/squads', pedido);
  expect(status).toBe(esperado);
  expect(corpo).toEqual({ mensagem: 'Pedido inválido.' });
});

test('rota desconhecida da API recebe 404 em JSON', async () => {
  const { status, corpo } = await api.chamar('/api/nada');
  expect(status).toBe(404);
  expect(corpo).toEqual({ mensagem: 'Rota não encontrada.' });
});

test('sem banco, responde 500 sem mostrar o detalhe do erro', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});
  const semBanco = conectar('postgres://squad:segredo@127.0.0.1:1/squad');
  const quebrada = await subirApi(semBanco);

  const { status, corpo } = await quebrada.chamar('/api/jogadores');

  expect(status).toBe(500);
  expect(corpo).toEqual({ mensagem: 'Erro inesperado. Tente de novo.' });
  expect(log).toHaveBeenCalledOnce();

  quebrada.fechar();
  await semBanco.destroy();
  vi.restoreAllMocks();
});
