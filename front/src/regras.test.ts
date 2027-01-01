import { expect, test } from 'vitest';
import { maximoDaProxima } from './regras';

test.each([
  ['começo', 10, 5, 6],
  ['depois de um de R$ 5', 5, 4, 2],
  ['depois de um de R$ 4', 6, 4, 3],
  ['depois de R$ 4 e R$ 3', 3, 3, 1],
  ['última vaga com R$ 6 sobrando', 6, 1, 6],
  ['squad completo', 3, 0, 0],
])('preço máximo no %s', (_caso, saldo, vagas, esperado) => {
  expect(maximoDaProxima(saldo, vagas)).toBe(esperado);
});
