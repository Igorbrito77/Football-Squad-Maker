import { join } from 'node:path';
import knex from 'knex';

export function conectar(url: string) {
  return knex({
    client: 'pg',
    connection: { connectionString: url, connectionTimeoutMillis: 10_000 },
    // Nenhuma conexão parada: o banco gratuito do Neon dorme e derruba as que ficam abertas.
    pool: { min: 0, max: 10 },
    migrations: { directory: join(import.meta.dirname, 'migrations') },
  });
}
