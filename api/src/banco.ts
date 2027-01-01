import { join } from 'node:path';
import knex from 'knex';

export function conectar(url: string) {
  return knex({
    client: 'pg',
    connection: url,
    migrations: { directory: join(import.meta.dirname, 'migrations') },
  });
}
