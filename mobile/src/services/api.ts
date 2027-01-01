import { SITE } from '../site';

export interface Jogador {
  id: number;
  nome: string;
  valor: number;
}

export interface DadosDaMontagem {
  orcamento: number;
  tamanho: number;
  nome: { minimo: number; maximo: number };
  jogadores: Jogador[];
}

export interface Squad {
  codigo: string;
  nome: string;
  total: number;
  jogadores: Jogador[];
}

export class ErroDaApi extends Error {
  status: number;

  constructor(status: number, mensagem: string) {
    super(mensagem);
    this.status = status;
  }
}

// O servidor gratuito dorme e leva cerca de um minuto para acordar.
const PRAZO_EM_MS = 75_000;

async function chamar<T>(
  rota: string,
  { signal, ...opcoes }: RequestInit = {},
): Promise<T> {
  const prazo = AbortSignal.timeout(PRAZO_EM_MS);
  const resposta = await fetch(`${SITE}/api${rota}`, {
    ...opcoes,
    signal: signal ? AbortSignal.any([signal, prazo]) : prazo,
  });
  // Resposta que não veio da API, como uma página de espera, não é JSON e cai como erro aqui.
  const corpo = await resposta.json();
  if (!resposta.ok) throw new ErroDaApi(resposta.status, corpo.mensagem);
  return corpo;
}

export const buscarJogadores = (signal: AbortSignal) =>
  chamar<DadosDaMontagem>('/jogadores', { signal });

export const buscarSquad = (codigo: string, signal: AbortSignal) =>
  chamar<Squad>(`/squads/${encodeURIComponent(codigo)}`, { signal });

export const buscarSquads = (codigos: string[], signal: AbortSignal) =>
  chamar<Squad[]>(`/squads?codigos=${codigos.join(',')}`, { signal });

export const salvarSquad = (nome: string, jogadores: number[]) =>
  chamar<{ codigo: string }>('/squads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nome, jogadores }),
  });

/** Recusa da API já traz o motivo em português. O resto é falha de conexão ou do servidor. */
export const mensagemDe = (erro: unknown) =>
  erro instanceof ErroDaApi && erro.status < 500
    ? erro.message
    : 'O servidor não respondeu. Confira sua conexão e tente de novo.';
