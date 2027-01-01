import { describe, expect, test } from 'vitest';
import { conferirSquad, type Jogador } from '../src/regras.ts';

// Ids 1 a 5 custam R$ 1, 6 a 10 custam R$ 2, e assim por diante.
const disponiveis: Jogador[] = Array.from({ length: 25 }, (_, i) => ({
  id: i + 1,
  nome: `Jogador ${i + 1}`,
  valor: Math.floor(i / 5) + 1,
}));
const baratos = [1, 2, 3, 4, 5];

describe('conferirSquad', () => {
  test.each([
    ['o mínimo, R$ 5', baratos],
    ['o orçamento inteiro, R$ 10', [1, 2, 3, 6, 21]],
  ])('aceita %s', (_caso, ids) => {
    const squad = conferirSquad(
      { nome: ' Meu squad ', jogadores: ids },
      disponiveis,
    );
    expect(squad.nome).toBe('Meu squad');
    expect(squad.jogadores.map(({ id }) => id)).toEqual(ids);
  });

  test.each([
    ['4 jogadores', [1, 2, 3, 4], /ter 5 jogadores/],
    ['6 jogadores', [1, 2, 3, 4, 5, 6], /ter 5 jogadores/],
    ['nenhuma lista', undefined, /ter 5 jogadores/],
    ['jogador repetido', [1, 2, 3, 4, 4], /repetido/],
    ['jogador inexistente', [1, 2, 3, 4, 99], /não existe/],
    ['id que não cabe no banco', [1, 2, 3, 4, 1e15], /não existe/],
    ['id em texto', [1, 2, 3, 4, '5'], /não existe/],
    ['total de R$ 11', [1, 2, 3, 11, 21], /custa R\$ 11/],
  ])('recusa %s', (_caso, jogadores, motivo) => {
    expect(() =>
      conferirSquad({ nome: 'Meu squad', jogadores }, disponiveis),
    ).toThrow(motivo);
  });

  test.each([
    ['2 caracteres', 'ab'],
    ['31 caracteres', 'a'.repeat(31)],
    ['só espaços', '     '],
    ['quebra de linha', 'Meu\nsquad'],
    ['caractere nulo', 'Meu\u0000squad'],
    ['nome que não é texto', 12345],
    ['nenhum nome', undefined],
  ])('recusa nome com %s', (_caso, nome) => {
    expect(() =>
      conferirSquad({ nome, jogadores: baratos }, disponiveis),
    ).toThrow(/de 3 a 30 caracteres/);
  });

  test.each([['abc'], ['a'.repeat(30)], ['⚽'.repeat(30)], ['Squad do Zé 10']])(
    'aceita o nome "%s"',
    (nome) => {
      expect(
        conferirSquad({ nome, jogadores: baratos }, disponiveis).nome,
      ).toBe(nome);
    },
  );

  test.each([[undefined], [null], ['texto'], [[]]])(
    'recusa o pedido %j',
    (pedido) => {
      expect(() => conferirSquad(pedido, disponiveis)).toThrow();
    },
  );
});
