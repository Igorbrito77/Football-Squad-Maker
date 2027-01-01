import { useEffect, useState } from 'react';
import Texto from '../Texto';

const DEMORA_EM_MS = 8_000;

/** Mensagem de espera. Se passar do normal, explica o motivo: o servidor gratuito dorme quando ninguém usa o site. */
export const Carregando = ({ children }: { children: string }) => {
  const [demorando, setDemorando] = useState(false);

  useEffect(() => {
    const relogio = setTimeout(() => setDemorando(true), DEMORA_EM_MS);
    return () => clearTimeout(relogio);
  }, []);

  return (
    <Texto aria-live="polite">
      {children}
      {demorando &&
        ' O servidor pode estar acordando, e isso leva cerca de um minuto.'}
    </Texto>
  );
};
