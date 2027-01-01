export interface Jogador {
  id: number;
  nome: string;
  valor: number;
}

export interface DadosDaMontagem {
  orcamento: number;
  tamanho: number;
  jogadores: Jogador[];
}

export async function buscarJogadores(
  signal?: AbortSignal,
): Promise<DadosDaMontagem> {
  const resposta = await fetch('/api/jogadores', { signal });
  if (!resposta.ok) throw new Error(`A API respondeu ${resposta.status}`);
  return resposta.json();
}
