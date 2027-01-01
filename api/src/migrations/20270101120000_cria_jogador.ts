import type { Knex } from 'knex';

// O preço máximo da próxima escolha (RN05) conta com pelo menos 5 jogadores de R$ 1.
const nomesPorValor = [
  {
    valor: 5,
    nomes: ['Messi', 'C. Ronaldo', 'Ronaldinho Gaúcho', 'Maldini', 'Romário'],
  },
  {
    valor: 4,
    nomes: ['Pirlo', 'Neymar', 'Ibrahimović', 'Rooney', 'Baresi'],
  },
  {
    valor: 3,
    nomes: ['Gamarra', 'Seedorf', 'Drogba', 'Nedvěd', 'Juninho Pernambucano'],
  },
  {
    valor: 2,
    nomes: ['Forlán', 'Valderrama', 'Petković', 'Hulk', 'Higuita'],
  },
  {
    valor: 1,
    nomes: [
      'Loco Abreu',
      'Túlio Maravilha',
      'Vampeta',
      'Obina',
      'Aloísio Chulapa',
    ],
  },
];

export async function up(banco: Knex) {
  await banco.schema.createTable('jogador', (tabela) => {
    tabela.increments('id');
    tabela.text('nome').notNullable().unique();
    tabela.integer('valor').notNullable().checkBetween([1, 5]);
  });

  await banco('jogador').insert(
    nomesPorValor.flatMap(({ valor, nomes }) =>
      nomes.map((nome) => ({ nome, valor })),
    ),
  );
}

export async function down(banco: Knex) {
  await banco.schema.dropTable('jogador');
}
