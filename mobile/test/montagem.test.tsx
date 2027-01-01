import { DeviceEventEmitter } from 'react-native';
import { act, fireEvent, screen, within } from '@testing-library/react-native';
import { router } from 'expo-router';
import {
  abrir,
  abrirMontagem,
  api,
  campoNome,
  cartao,
  CHAVE,
  escolher,
  faixa,
  liberados,
  placar,
  preencher,
  responder,
  salvar,
  tocar,
} from './apoio';

const pagina = () => screen.getByTestId('pagina');

describe('montagem', () => {
  test('começa com 5 vagas, R$ 10 e todos os jogadores liberados', async () => {
    await abrirMontagem();

    for (const valor of [5, 4, 3, 2, 1]) {
      expect(within(faixa(valor)).getAllByRole('button')).toHaveLength(5);
    }
    expect(within(placar()).getAllByText('Vaga')).toHaveLength(5);
    expect(placar()).toHaveTextContent(/Saldo R\$ 10/);
    expect(placar()).toHaveTextContent(/até R\$ 5/);
    expect(liberados()).toEqual([5, 4, 3, 2, 1]);
  });

  test('escolher um de R$ 5 libera só os de R$ 1 e R$ 2, e tirar desfaz', async () => {
    await abrirMontagem();

    await escolher('J51');
    expect(placar()).toHaveTextContent(/Saldo R\$ 5/);
    expect(placar()).toHaveTextContent(/até R\$ 2/);
    expect(liberados()).toEqual([2, 1]);
    expect(faixa(4)).toHaveTextContent(
      /Bloqueados: o próximo pode custar até R\$ 2/,
    );

    await escolher('J51');
    expect(placar()).toHaveTextContent(/Saldo R\$ 10/);
    expect(liberados()).toEqual([5, 4, 3, 2, 1]);
  });

  test('com R$ 4 e R$ 3, completa com três de R$ 1', async () => {
    await abrirMontagem();

    await escolher('J41', 'J31');
    expect(liberados()).toEqual([1]);

    await escolher('J11', 'J12', 'J13');
    expect(placar()).toHaveTextContent(/Saldo R\$ 0/);
    expect(placar()).toHaveTextContent(/Squad completo!/);
    expect(liberados()).toEqual([]);
  });

  test('na última vaga, o limite é o saldo', async () => {
    await abrirMontagem();
    await escolher('J21', 'J22', 'J23', 'J11');

    expect(liberados()).toEqual([3, 2, 1]);
    expect(faixa(4)).toHaveTextContent(/Bloqueados: o saldo é de R\$ 3\./);
  });

  test('tira um jogador pela vaga', async () => {
    await abrirMontagem();
    await escolher('J51', 'J11');

    await tocar('Tirar J51');

    expect(placar()).toHaveTextContent(/Saldo R\$ 9/);
    expect(cartao('J51')).not.toBeSelected();
  });

  test('o leitor de tela ouve nome, preço e situação', async () => {
    await abrirMontagem();
    await escolher('J51');

    expect(screen.getByLabelText('J51, R$ 5, No squad')).toBeSelected();
    expect(screen.getByLabelText('J41, R$ 4, Bloqueado')).toBeDisabled();
    expect(screen.getByLabelText('J11, R$ 1')).toBeEnabled();
  });

  test('só libera o salvar com 5 jogadores e nome válido, e diz o que falta', async () => {
    await abrirMontagem();
    expect(salvar()).toBeDisabled();
    expect(
      screen.getByText(
        'Falta escolher 5 jogadores e dar um nome de 3 a 30 caracteres.',
      ),
    ).toBeVisible();

    await preencher('Baratos', ['J11', 'J12', 'J13', 'J14']);
    expect(salvar()).toBeDisabled();
    expect(screen.getByText('Falta escolher 1 jogador.')).toBeVisible();

    await escolher('J15');
    expect(salvar()).toBeEnabled();

    await fireEvent.changeText(campoNome(), '     ');
    expect(salvar()).toBeDisabled();
  });

  test('tocar duas vezes em salvar grava um só, e voltar não mostra a montagem', async () => {
    await abrir('/');
    await tocar('Monte seu squad', 'link');
    await screen.findByTestId('placar');
    await preencher(' Craques ', ['J51', 'J21', 'J11', 'J12', 'J13']);

    const botao = salvar();
    await act(async () => {
      void fireEvent.press(botao);
      void fireEvent.press(botao);
    });

    expect(
      await screen.findByRole('heading', { name: 'Craques' }),
    ).toBeVisible();
    expect(screen).toHavePathname('/squads/codigo-1');
    expect(api.envios).toEqual([
      { nome: 'Craques', ids: [51, 21, 11, 12, 13] },
    ]);

    await act(async () => router.back());
    expect(screen).toHavePathname('/');
  });

  test('quem volta durante o salvamento fica onde está, e o squad entra na lista', async () => {
    await abrir('/');
    await tocar('Monte seu squad', 'link');
    await screen.findByTestId('placar');
    await preencher('Demorado');

    let liberar = () => {};
    const responderPedido = api.buscar.getMockImplementation()!;
    api.buscar.mockImplementationOnce(async (...pedido) => {
      await new Promise<void>((ok) => (liberar = ok));
      return responderPedido(...pedido);
    });
    await fireEvent.press(salvar());
    await act(async () => router.back());
    await act(async () => liberar());

    expect(api.envios).toHaveLength(1);
    expect(screen).toHavePathname('/');
    expect(JSON.parse(localStorage.getItem(CHAVE)!)).toEqual(['codigo-1']);
  });

  test('se a API cair ao salvar, avisa, mantém tudo e salva depois', async () => {
    await abrirMontagem();
    await preencher('Baratos');

    api.foraDoAr = true;
    await fireEvent.press(salvar());

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /O servidor não respondeu/,
    );
    expect(campoNome()).toHaveDisplayValue('Baratos');
    expect(
      within(placar()).getAllByRole('button', { name: /^Tirar/ }),
    ).toHaveLength(5);

    api.foraDoAr = false;
    await fireEvent.press(salvar());
    expect(
      await screen.findByRole('heading', { name: 'Baratos' }),
    ).toBeVisible();
  });

  test.each([
    [
      'mostra o motivo de uma recusa da API',
      () => responder({ mensagem: 'Espere um pouco.' }, 429),
      /Espere um pouco\./,
    ],
    [
      'trata uma página que não é da API como falha',
      () => ({ ...responder(null), json: () => Promise.reject(new Error()) }),
      /O servidor não respondeu/,
    ],
    [
      'não mostra detalhe de erro do servidor',
      () => responder({ mensagem: 'detalhe' }, 500),
      /O servidor não respondeu/,
    ],
  ])('%s', async (_caso, resposta, esperado) => {
    await abrirMontagem();
    await preencher('Baratos');
    api.buscar.mockImplementationOnce(async () => resposta());

    await fireEvent.press(salvar());

    expect(await screen.findByRole('alert')).toHaveTextContent(esperado);
    expect(campoNome()).toHaveDisplayValue('Baratos');
  });

  test('se a API não responder, explica a demora e depois desiste', async () => {
    await abrirMontagem();
    await preencher('Baratos');

    const prazo = new AbortController();
    jest.spyOn(AbortSignal, 'timeout').mockReturnValue(prazo.signal);
    api.buscar.mockImplementationOnce(
      (_rota, { signal }: RequestInit) =>
        new Promise((_ok, recusar) => {
          signal!.addEventListener('abort', () => recusar(new Error('Prazo')));
        }),
    );
    jest.useFakeTimers({ doNotFake: ['queueMicrotask', 'nextTick'] });
    try {
      await fireEvent.press(salvar());
      expect(screen.getByText('Salvando o squad...')).toBeVisible();
      expect(salvar()).toBeDisabled();

      await act(async () => jest.advanceTimersByTime(8_000));
      expect(screen.getByText(/O servidor pode estar acordando/)).toBeVisible();
    } finally {
      jest.useRealTimers();
    }

    await act(async () => prazo.abort());
    expect(await screen.findByRole('alert')).toHaveTextContent(
      /O servidor não respondeu/,
    );
    expect(salvar()).toBeEnabled();
  });

  test('com o teclado aberto, o placar se solta para não cobrir o nome', async () => {
    await abrirMontagem();
    expect(pagina().props.stickyHeaderIndices).toEqual([1]);

    const teclado = { screenX: 0, screenY: 400, width: 360, height: 300 };
    await act(async () =>
      DeviceEventEmitter.emit('keyboardDidShow', { endCoordinates: teclado }),
    );
    expect(pagina().props.stickyHeaderIndices).toBeUndefined();

    await act(async () => DeviceEventEmitter.emit('keyboardDidHide'));
    expect(pagina().props.stickyHeaderIndices).toEqual([1]);
  });

  test('se os jogadores não carregarem, dá para tentar de novo', async () => {
    api.foraDoAr = true;
    await abrir('/criar-squad');
    await screen.findByRole('alert');

    api.foraDoAr = false;
    await tocar('Tentar de novo');

    expect(await screen.findByTestId('preco-5')).toBeVisible();
    expect(screen.queryByRole('alert')).toBeNull();
  });
});

test('a tela inicial leva à montagem, e dois toques abrem uma só', async () => {
  await abrir('/');
  const botao = screen.getByRole('link', { name: 'Monte seu squad' });
  await act(async () => {
    void fireEvent.press(botao);
    void fireEvent.press(botao);
  });
  expect(await screen.findByTestId('placar')).toBeVisible();

  await act(async () => router.back());
  expect(screen).toHavePathname('/');
});
