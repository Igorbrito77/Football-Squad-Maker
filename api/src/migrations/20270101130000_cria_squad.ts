import type { Knex } from 'knex';

export async function up(banco: Knex) {
  await banco.schema.createTable('squad', (tabela) => {
    tabela.text('codigo').primary();
    tabela.text('nome').notNullable();
    tabela.timestamp('criado_em').notNullable().defaultTo(banco.fn.now());
  });

  await banco.schema.createTable('squad_jogador', (tabela) => {
    tabela
      .text('codigo_squad')
      .notNullable()
      .references('squad.codigo')
      .onDelete('CASCADE');
    tabela.integer('jogador_id').notNullable().references('jogador.id');
    tabela.primary(['codigo_squad', 'jogador_id']);
  });
}

export async function down(banco: Knex) {
  await banco.schema.dropTable('squad_jogador');
  await banco.schema.dropTable('squad');
}
