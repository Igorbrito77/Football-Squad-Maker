import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import App from './App';

const jogadores = [
  { id: 1, nome: 'Messi', valor: 5 },
  { id: 2, nome: 'Romário', valor: 5 },
  { id: 3, nome: 'Vampeta', valor: 1 },
];

function responder(corpo: unknown, status = 200) {
  const fetch = vi.fn(async () => Response.json(corpo, { status }));
  vi.stubGlobal('fetch', fetch);
  return fetch;
}

async function abrirMontagem() {
  render(<App />);
  await userEvent.click(screen.getByRole('link', { name: 'Monte seu Squad' }));
}

test('a montagem mostra os jogadores da API, agrupados por preço', async () => {
  const fetch = responder({ orcamento: 10, tamanho: 5, jogadores });
  await abrirMontagem();

  const caros = await screen.findByRole('region', { name: 'R$ 5' });
  const baratos = screen.getByRole('region', { name: 'R$ 1' });

  expect(fetch).toHaveBeenCalledWith('/api/jogadores', expect.anything());
  expect(within(caros).getAllByRole('button')).toHaveLength(2);
  expect(within(baratos).getByRole('button')).toHaveTextContent('Vampeta');
  expect(
    screen.getByRole('heading', { name: 'Monte seu Squad com R$ 10' }),
  ).toBeVisible();
});

test('marca um jogador por preço', async () => {
  responder({ orcamento: 10, tamanho: 5, jogadores });
  await abrirMontagem();

  await userEvent.click(await screen.findByRole('button', { name: 'Messi' }));
  await userEvent.click(screen.getByRole('button', { name: 'Vampeta' }));
  await userEvent.click(screen.getByRole('button', { name: 'Romário' }));

  const marcados = screen.getAllByRole('button', { pressed: true });
  expect(marcados.map((b) => b.textContent)).toEqual(['Romário', 'Vampeta']);
});

test('avisa quando a API falha', async () => {
  responder({ mensagem: 'Erro inesperado. Tente de novo.' }, 500);
  await abrirMontagem();

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Não foi possível carregar os jogadores.',
  );
});
