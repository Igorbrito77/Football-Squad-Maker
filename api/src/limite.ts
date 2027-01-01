import type { Request } from 'express';
import { ipKeyGenerator, rateLimit } from 'express-rate-limit';

const UMA_HORA = 60 * 60 * 1000;

/**
 * Até 20 squads salvos por hora para cada origem (RN18). Pedido recusado não conta.
 * A contagem fica na memória: o plano gratuito tem um servidor só, e reiniciar zera.
 */
export function limitarSquads({ noRender }: { noRender: boolean }) {
  // No Render, o IP de quem acessa chega neste cabeçalho. Fora dele, qualquer pessoa poderia forjá-lo.
  const ipDe = (req: Request) =>
    (noRender && req.get('CF-Connecting-IP')) || req.ip || '';

  return rateLimit({
    windowMs: UMA_HORA,
    limit: 20,
    skipFailedRequests: true,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    // Em IPv6, conta o bloco /64: uma pessoa só tem bilhões de endereços.
    keyGenerator: (req) => ipKeyGenerator(ipDe(req), 64),
    message: {
      mensagem:
        'Muitos squads salvos em pouco tempo. Espere até uma hora e tente de novo.',
    },
  });
}
