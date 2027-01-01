export const ORCAMENTO = 10;
export const TAMANHO_SQUAD = 5;
export const TAMANHO_DO_NOME = { minimo: 3, maximo: 30 };

export interface Jogador {
  id: number;
  nome: string;
  valor: number;
}

export class SquadInvalido extends Error {}

/**
 * Confere o que chegou da tela (RN08 e RN09) e devolve o nome já sem os espaços das pontas e os jogadores do banco.
 * O preço vem sempre de `disponiveis`: o que a chamada disser sobre valores é ignorado.
 */
export function conferirSquad(pedido: unknown, disponiveis: Jogador[]) {
  const { nome, jogadores: ids } = (pedido ?? {}) as Record<string, unknown>;

  const nomeLimpo = typeof nome === 'string' ? nome.trim() : '';
  const letras = [...nomeLimpo].length; // conta emoji como um caractere
  const { minimo, maximo } = TAMANHO_DO_NOME;
  if (letras < minimo || letras > maximo || /\p{Cc}/u.test(nomeLimpo)) {
    throw new SquadInvalido(
      `O nome do squad precisa ter de ${minimo} a ${maximo} caracteres.`,
    );
  }

  if (!Array.isArray(ids) || ids.length !== TAMANHO_SQUAD) {
    throw new SquadInvalido(`O squad precisa ter ${TAMANHO_SQUAD} jogadores.`);
  }
  if (new Set(ids).size !== ids.length) {
    throw new SquadInvalido('O squad não pode ter jogador repetido.');
  }

  const jogadores = disponiveis.filter(({ id }) => ids.includes(id));
  if (jogadores.length !== ids.length) {
    throw new SquadInvalido('O squad tem um jogador que não existe.');
  }

  const total = somar(jogadores);
  if (total > ORCAMENTO) {
    throw new SquadInvalido(
      `O squad custa R$ ${total}, e o orçamento é de R$ ${ORCAMENTO}.`,
    );
  }

  return { nome: nomeLimpo, jogadores };
}

export function somar(jogadores: Jogador[]) {
  return jogadores.reduce((total, { valor }) => total + valor, 0);
}
