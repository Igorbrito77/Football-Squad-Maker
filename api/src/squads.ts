import { randomBytes } from 'node:crypto';
import type { Knex } from 'knex';
import { somar, type Jogador } from './regras.ts';

export interface Squad {
  codigo: string;
  nome: string;
  total: number;
  jogadores: Jogador[];
}

// 64 bits sorteados: não dá para adivinhar o link de outra pessoa (RN12).
const sortearCodigo = () => randomBytes(8).toString('base64url');
const FORMATO_DO_CODIGO = /^[\w-]{11}$/;

export function listarJogadores(banco: Knex): Promise<Jogador[]> {
  return banco('jogador')
    .select('id', 'nome', 'valor')
    .orderBy([{ column: 'valor', order: 'desc' }, { column: 'id' }]);
}

export async function salvarSquad(
  banco: Knex,
  { nome, jogadores }: Pick<Squad, 'nome' | 'jogadores'>,
) {
  const codigo = sortearCodigo();

  await banco.transaction(async (transacao) => {
    await transacao('squad').insert({ codigo, nome });
    await transacao('squad_jogador').insert(
      jogadores.map(({ id }) => ({ codigo_squad: codigo, jogador_id: id })),
    );
  });

  return codigo;
}

/** Devolve os squads que existem entre os códigos pedidos, do mais novo para o mais antigo. */
export async function buscarSquads(
  banco: Knex,
  codigos: string[],
): Promise<Squad[]> {
  const validos = codigos.filter((codigo) => FORMATO_DO_CODIGO.test(codigo));
  if (!validos.length) return [];

  const linhas: (Jogador & { codigo: string; nome_squad: string })[] =
    await banco('squad as s')
      .join('squad_jogador as sj', 'sj.codigo_squad', 's.codigo')
      .join('jogador as j', 'j.id', 'sj.jogador_id')
      .whereIn('s.codigo', validos)
      .select('s.codigo', 's.nome as nome_squad', 'j.id', 'j.nome', 'j.valor')
      .orderBy([
        { column: 's.criado_em', order: 'desc' },
        { column: 's.codigo' },
        { column: 'j.valor', order: 'desc' },
        { column: 'j.id' },
      ]);

  return [...Map.groupBy(linhas, ({ codigo }) => codigo)].map(
    ([codigo, doSquad]) => {
      const jogadores = doSquad.map(({ id, nome, valor }) => ({
        id,
        nome,
        valor,
      }));
      return {
        codigo,
        nome: doSquad[0]!.nome_squad,
        total: somar(jogadores),
        jogadores,
      };
    },
  );
}
