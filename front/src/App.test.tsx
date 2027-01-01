import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import App from './App';
import type { Squad } from './services/api';

// "J51" é o primeiro jogador de R$ 5, "J52", o segundo, e assim por diante.
const jogadores = [5, 4, 3, 2, 1].flatMap((valor) =>
  [1, 2, 3, 4, 5].map((n) => ({
    id: valor * 10 + n,
    nome: `J${valor}${n}`,
    valor,
  })),
);
const montagem = {
  orcamento: 10,
  tamanho: 5,
  nome: { minimo: 3, maximo: 30 },
  jogadores,
};

/** API de mentira, com os squads guardados na memória. */
let salvos: Squad[];
let envios: unknown[];
let foraDoAr: boolean;

beforeEach(() => {
  salvos = [];
  envios = [];
  foraDoAr = false;

  vi.stubGlobal(
    'fetch',
    vi.fn(async (endereco: string, { body }: RequestInit = {}) => {
      if (foraDoAr) throw new TypeError('Failed to fetch');
      const url = new URL(endereco, 'http://teste');

      if (url.pathname === '/api/jogadores') return Response.json(montagem);
      if (body) {
        const { nome, jogadores: ids } = JSON.parse(body as string);
        envios.push({ nome, ids });
        const codigo = `codigo-${salvos.length + 1}`;
        const doSquad = jogadores.filter(({ id }) => ids.includes(id));
        salvos.unshift({ codigo, nome, total: 10, jogadores: doSquad });
        return Response.json({ codigo }, { status: 201 });
      }
      if (url.pathname === '/api/squads') {
        const codigos = url.searchParams.get('codigos')!.split(',');
        return Response.json(
          salvos.filter(({ codigo }) => codigos.includes(codigo)),
        );
      }
      const squad = salvos.find(
        ({ codigo }) => url.pathname === `/api/squads/${codigo}`,
      );
      return squad
        ? Response.json(squad)
        : Response.json({ mensagem: 'Squad não encontrado.' }, { status: 404 });
    }),
  );
});

function abrir(rota: string) {
  window.history.replaceState(null, '', rota);
  return render(<App />);
}

async function abrirMontagem() {
  abrir('/criar-squad');
  await screen.findByRole('region', { name: 'Seu squad' });
}

const cartao = (nome: string) =>
  screen.getByRole('button', { name: new RegExp(`^${nome}`) });
const placar = () => screen.getByRole('region', { name: 'Seu squad' });
const salvar = () => screen.getByRole('button', { name: /^Salv/ });

async function escolher(...nomes: string[]) {
  for (const nome of nomes) await userEvent.click(cartao(nome));
}

/** Preços em que ainda dá para escolher alguém. */
const liberados = () =>
  [5, 4, 3, 2, 1].filter((valor) =>
    within(screen.getByRole('region', { name: `R$ ${valor}` }))
      .getAllByRole('button', { pressed: false })
      .some((botao) => !(botao as HTMLButtonElement).disabled),
  );

describe('montagem', () => {
  test('começa com 5 vagas, R$ 10 e todos os jogadores liberados', async () => {
    await abrirMontagem();

    for (const valor of [5, 4, 3, 2, 1]) {
      const faixa = screen.getByRole('region', { name: `R$ ${valor}` });
      expect(within(faixa).getAllByRole('button')).toHaveLength(5);
    }
    expect(within(placar()).getAllByText('Vaga')).toHaveLength(5);
    expect(placar()).toHaveTextContent('Saldo R$ 10');
    expect(placar()).toHaveTextContent('até R$ 5');
    expect(liberados()).toEqual([5, 4, 3, 2, 1]);
  });

  test('escolher um de R$ 5 libera só os de R$ 1 e R$ 2, e tirar desfaz', async () => {
    await abrirMontagem();

    await escolher('J51');
    expect(placar()).toHaveTextContent('Saldo R$ 5');
    expect(placar()).toHaveTextContent('até R$ 2');
    expect(liberados()).toEqual([2, 1]);
    expect(screen.getByRole('region', { name: 'R$ 4' })).toHaveTextContent(
      'Bloqueados: o próximo pode custar até R$ 2',
    );

    await escolher('J51');
    expect(placar()).toHaveTextContent('Saldo R$ 10');
    expect(liberados()).toEqual([5, 4, 3, 2, 1]);
  });

  test('com R$ 4 e R$ 3, completa com três de R$ 1', async () => {
    await abrirMontagem();

    await escolher('J41', 'J31');
    expect(liberados()).toEqual([1]);

    await escolher('J11', 'J12', 'J13');
    expect(placar()).toHaveTextContent('Saldo R$ 0');
    expect(placar()).toHaveTextContent('Squad completo!');
    expect(liberados()).toEqual([]);
  });

  test('na última vaga, o limite é o saldo', async () => {
    await abrirMontagem();
    await escolher('J21', 'J22', 'J23', 'J11');

    expect(liberados()).toEqual([3, 2, 1]);
    expect(screen.getByRole('region', { name: 'R$ 4' })).toHaveTextContent(
      'Bloqueados: o saldo é de R$ 3.',
    );
  });

  test('tira um jogador pela vaga', async () => {
    await abrirMontagem();
    await escolher('J51', 'J11');

    await userEvent.click(screen.getByRole('button', { name: /Tirar\s*J51/ }));

    expect(placar()).toHaveTextContent('Saldo R$ 9');
    expect(cartao('J51')).toHaveAttribute('aria-pressed', 'false');
  });

  test('só libera o salvar com 5 jogadores e nome válido, e diz o que falta', async () => {
    await abrirMontagem();
    expect(salvar()).toBeDisabled();
    expect(
      screen.getByText(
        'Falta escolher 5 jogadores e dar um nome de 3 a 30 caracteres.',
      ),
    ).toBeVisible();

    await escolher('J11', 'J12', 'J13', 'J14');
    await userEvent.type(screen.getByLabelText('Nome do squad'), 'Baratos');
    expect(salvar()).toBeDisabled();
    expect(screen.getByText('Falta escolher 1 jogador.')).toBeVisible();

    await escolher('J15');
    expect(salvar()).toBeEnabled();

    await userEvent.clear(screen.getByLabelText('Nome do squad'));
    await userEvent.type(screen.getByLabelText('Nome do squad'), '     ');
    expect(salvar()).toBeDisabled();
  });

  test('clicar duas vezes em salvar grava um squad só e abre a página dele', async () => {
    await abrirMontagem();
    await escolher('J51', 'J21', 'J11', 'J12', 'J13');
    await userEvent.type(screen.getByLabelText('Nome do squad'), ' Craques ');

    await userEvent.dblClick(salvar());

    expect(
      await screen.findByRole('heading', { name: 'Craques' }),
    ).toHaveFocus();
    expect(window.location.pathname).toBe('/squads/codigo-1');
    expect(envios).toEqual([{ nome: 'Craques', ids: [51, 21, 11, 12, 13] }]);
  });

  test('se a API cair ao salvar, avisa, mantém tudo e salva depois', async () => {
    await abrirMontagem();
    await escolher('J11', 'J12', 'J13', 'J14', 'J15');
    await userEvent.type(screen.getByLabelText('Nome do squad'), 'Baratos');

    foraDoAr = true;
    await userEvent.click(salvar());

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'O servidor não respondeu',
    );
    expect(screen.getByLabelText('Nome do squad')).toHaveValue('Baratos');
    expect(
      within(placar()).getAllByRole('button', { name: /^Tirar/ }),
    ).toHaveLength(5);

    foraDoAr = false;
    await userEvent.click(salvar());
    expect(
      await screen.findByRole('heading', { name: 'Baratos' }),
    ).toBeVisible();
  });

  test.each([
    [
      'mostra o motivo de uma recusa da API',
      () => Response.json({ mensagem: 'Espere um pouco.' }, { status: 429 }),
      'Espere um pouco.',
    ],
    [
      'trata uma página que não é da API como falha',
      () => new Response('<html>Aguarde</html>', { status: 200 }),
      'O servidor não respondeu',
    ],
    [
      'não mostra detalhe de erro do servidor',
      () => Response.json({ mensagem: 'detalhe' }, { status: 500 }),
      'O servidor não respondeu',
    ],
  ])('%s', async (_caso, responder, esperado) => {
    await abrirMontagem();
    await escolher('J11', 'J12', 'J13', 'J14', 'J15');
    await userEvent.type(screen.getByLabelText('Nome do squad'), 'Baratos');
    vi.mocked(fetch).mockImplementationOnce(async () => responder());

    await userEvent.click(salvar());

    expect(await screen.findByRole('alert')).toHaveTextContent(esperado);
    expect(screen.getByLabelText('Nome do squad')).toHaveValue('Baratos');
  });

  test('se a API não responder, explica a demora e depois desiste', async () => {
    await abrirMontagem();
    await escolher('J11', 'J12', 'J13', 'J14', 'J15');
    await userEvent.type(screen.getByLabelText('Nome do squad'), 'Baratos');

    const prazo = new AbortController();
    vi.spyOn(AbortSignal, 'timeout').mockReturnValue(prazo.signal);
    vi.mocked(fetch).mockImplementationOnce(
      (_rota, opcoes) =>
        new Promise((_ok, recusar) => {
          const { signal } = opcoes!;
          signal!.addEventListener('abort', () => recusar(signal!.reason));
        }),
    );
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    try {
      fireEvent.click(salvar());
      expect(screen.getByText('Salvando o squad...')).toBeVisible();
      expect(salvar()).toBeDisabled();

      act(() => vi.advanceTimersByTime(8_000));
      expect(screen.getByText(/O servidor pode estar acordando/)).toBeVisible();
    } finally {
      vi.useRealTimers();
    }

    prazo.abort(new DOMException('Prazo', 'TimeoutError'));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'O servidor não respondeu',
    );
    expect(salvar()).toBeEnabled();
  });

  test('se os jogadores não carregarem, dá para tentar de novo', async () => {
    foraDoAr = true;
    abrir('/criar-squad');
    const tentar = await screen.findByRole('button', {
      name: 'Tentar de novo',
    });

    foraDoAr = false;
    await userEvent.click(tentar);

    expect(await screen.findByRole('region', { name: 'R$ 5' })).toBeVisible();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});

describe('página do squad', () => {
  const squad: Squad = {
    codigo: 'abc',
    nome: 'Craques',
    total: 10,
    jogadores: jogadores.slice(0, 5),
  };

  test('mostra jogadores e total, e copia o link', async () => {
    salvos = [squad];
    const usuario = userEvent.setup(); // instala uma área de transferência de mentira
    abrir('/squads/abc');

    const lista = await screen.findByRole('region', { name: 'Jogadores' });
    expect(within(lista).getAllByRole('listitem')).toHaveLength(5);
    expect(lista).toHaveTextContent('Total R$ 10');

    await usuario.click(screen.getByRole('button', { name: 'Copiar link' }));
    expect(await screen.findByText('Link copiado!')).toBeVisible();
    expect(await navigator.clipboard.readText()).toBe(
      `${window.location.origin}/squads/abc`,
    );
  });

  test('sem permissão para copiar, orienta a copiar à mão', async () => {
    salvos = [squad];
    const usuario = userEvent.setup();
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error());
    abrir('/squads/abc');

    await usuario.click(
      await screen.findByRole('button', { name: 'Copiar link' }),
    );
    expect(await screen.findByText(/Selecione o link e copie/)).toBeVisible();
  });

  test('código que não existe leva a montar um squad', async () => {
    abrir('/squads/naoexiste');

    expect(
      await screen.findByRole('heading', { name: 'Squad não encontrado' }),
    ).toBeVisible();
    expect(
      screen.getByRole('link', { name: 'Monte seu squad' }),
    ).toHaveAttribute('href', '/criar-squad');
  });
});

describe('squads montados', () => {
  async function montarESalvar(nome: string) {
    const { unmount } = abrir('/criar-squad');
    await screen.findByRole('region', { name: 'Seu squad' });
    await escolher('J11', 'J12', 'J13', 'J14', 'J15');
    await userEvent.type(screen.getByLabelText('Nome do squad'), nome);
    await userEvent.click(salvar());
    await screen.findByRole('heading', { name: nome });
    unmount();
  }

  const nomes = async () =>
    (await screen.findAllByRole('listitem')).map(
      (item) => within(item).getByRole('link').textContent,
    );

  test('mostra os salvos neste navegador, do mais novo para o mais antigo', async () => {
    await montarESalvar('Primeiro');
    await montarESalvar('Segundo');

    abrir('/squads');

    expect(await nomes()).toEqual(['Segundo', 'Primeiro']);
  });

  test('sem nenhum, convida a montar o primeiro e não chama a API', async () => {
    abrir('/squads');

    expect(
      await screen.findByRole('link', { name: 'Monte o primeiro' }),
    ).toBeVisible();
    expect(fetch).not.toHaveBeenCalled();
  });

  test('guarda os 20 mais recentes', async () => {
    localStorage.setItem(
      'football-squad-maker:squads',
      JSON.stringify(Array.from({ length: 20 }, (_, i) => `antigo-${i}`)),
    );
    await montarESalvar('Novo');

    const codigos = JSON.parse(
      localStorage.getItem('football-squad-maker:squads')!,
    );
    expect(codigos).toHaveLength(20);
    expect(codigos[0]).toBe('codigo-1');
    expect(codigos).not.toContain('antigo-19');
  });

  test('ignora o que estiver estragado no armazenamento', async () => {
    localStorage.setItem('football-squad-maker:squads', '{quebrado');
    abrir('/squads');
    expect(
      await screen.findByRole('link', { name: 'Monte o primeiro' }),
    ).toBeVisible();
  });
});

test('a tela inicial leva à montagem', async () => {
  abrir('/');
  await userEvent.click(screen.getByRole('link', { name: 'Monte seu squad' }));
  expect(
    await screen.findByRole('region', { name: 'Seu squad' }),
  ).toBeVisible();
});

test('endereço desconhecido mostra uma saída', () => {
  abrir('/nada');
  expect(
    screen.getByRole('heading', { name: 'Página não encontrada' }),
  ).toBeVisible();
});
