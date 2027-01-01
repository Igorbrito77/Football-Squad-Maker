import { Share } from 'react-native';
import { act, fireEvent, screen, within } from '@testing-library/react-native';
import { router } from 'expo-router';
import type { Squad } from '../src/services/api';
import {
  abrir,
  api,
  CHAVE,
  jogadores,
  preencher,
  salvar,
  tocar,
} from './apoio';

describe('página do squad', () => {
  const squad: Squad = {
    codigo: 'abc',
    nome: 'Craques',
    total: 10,
    jogadores: jogadores.slice(0, 5),
  };

  test('mostra jogadores e total, e compartilha o link do site', async () => {
    api.salvos = [squad];
    const compartilhar = jest
      .spyOn(Share, 'share')
      .mockResolvedValue({ action: 'sharedAction', activityType: undefined });
    await abrir('/squads/abc');

    const escalacao = await screen.findByTestId('escalacao');
    for (const { nome } of squad.jogadores) {
      expect(within(escalacao).getByText(nome)).toBeVisible();
    }
    expect(escalacao).toHaveTextContent(/Total R\$ 10/);

    await tocar('Compartilhar');
    expect(compartilhar).toHaveBeenCalledWith({
      message: 'Craques: https://squad.teste/squads/abc',
    });
  });

  test('código que não existe leva a montar um squad', async () => {
    await abrir('/squads/naoexiste');
    await screen.findByRole('heading', { name: 'Squad não encontrado' });

    await tocar('Monte seu squad', 'link');
    expect(screen).toHavePathname('/criar-squad');
  });
});

describe('squads montados', () => {
  const nomes = async () =>
    (await screen.findAllByRole('link')).map(
      (item) => within(item).getByText(/^(Primeiro|Segundo)$/).props.children,
    );

  async function montarESalvar(nome: string) {
    await screen.findByTestId('placar');
    await preencher(nome);
    await fireEvent.press(salvar());
    await screen.findByRole('heading', { name: nome });
  }

  test('ao voltar para a lista, o squad novo já aparece, do mais novo para o mais antigo', async () => {
    await abrir('/squads');
    await screen.findByText('Nenhum squad salvo neste celular ainda.');
    expect(api.buscar).not.toHaveBeenCalled();

    await tocar('Monte o primeiro', 'link');
    await montarESalvar('Primeiro');
    await act(async () => router.back());
    expect(screen).toHavePathname('/squads');
    expect(await nomes()).toEqual(['Primeiro']);

    await act(async () => router.push('/criar-squad'));
    await montarESalvar('Segundo');
    await act(async () => router.back());
    await screen.findByText('Segundo');
    expect(await nomes()).toEqual(['Segundo', 'Primeiro']);
  });

  test('ao voltar sem squad novo, não busca de novo', async () => {
    api.salvos = [{ codigo: 'abc', nome: 'Primeiro', total: 5, jogadores: [] }];
    localStorage.setItem(CHAVE, '["abc"]');
    await abrir('/squads');

    await fireEvent.press(
      await screen.findByRole('link', { name: /Primeiro/ }),
    );
    await screen.findByTestId('escalacao');
    const antes = api.buscar.mock.calls.length;
    await act(async () => router.back());

    expect(await nomes()).toEqual(['Primeiro']);
    expect(api.buscar).toHaveBeenCalledTimes(antes);
  });

  test('guarda os 20 mais recentes', async () => {
    localStorage.setItem(
      CHAVE,
      JSON.stringify(Array.from({ length: 20 }, (_, i) => `antigo-${i}`)),
    );
    await abrir('/criar-squad');
    await montarESalvar('Novo');

    const codigos = JSON.parse(localStorage.getItem(CHAVE)!);
    expect(codigos).toHaveLength(20);
    expect(codigos[0]).toBe('codigo-1');
    expect(codigos).not.toContain('antigo-19');
  });

  test('ignora o que estiver estragado no armazenamento', async () => {
    localStorage.setItem(CHAVE, '{quebrado');
    await abrir('/squads');
    expect(
      await screen.findByRole('link', { name: 'Monte o primeiro' }),
    ).toBeVisible();
  });
});
