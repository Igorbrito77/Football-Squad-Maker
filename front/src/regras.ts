import type { Jogador } from './services/api';

export const somar = (jogadores: Jogador[]) =>
  jogadores.reduce((total, { valor }) => total + valor, 0);

/**
 * Preço máximo da próxima escolha (RN05): guarda R$ 1 para cada uma das outras vagas, para sempre dar para completar.
 * Com o squad completo, é zero.
 */
export const maximoDaProxima = (saldo: number, vagas: number) =>
  vagas > 0 ? saldo - (vagas - 1) : 0;
