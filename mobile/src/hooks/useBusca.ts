import { useCallback, useEffect, useState } from 'react';

interface Estado<T> {
  dados?: T;
  erro?: unknown;
}

/** Busca ao abrir a tela. `buscar` precisa ser estável: fora do componente ou com useCallback. */
export function useBusca<T>(buscar: (sinal: AbortSignal) => Promise<T>) {
  const [estado, setEstado] = useState<Estado<T>>({});
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    const controle = new AbortController();
    const concluir = (novo: Estado<T>) => {
      if (!controle.signal.aborted) setEstado(novo);
    };
    concluir({});
    buscar(controle.signal).then(
      (dados) => concluir({ dados }),
      (erro: unknown) => concluir({ erro }),
    );
    return () => controle.abort();
  }, [buscar, tentativa]);

  const tentarDeNovo = useCallback(() => setTentativa((n) => n + 1), []);

  return { ...estado, tentarDeNovo };
}
