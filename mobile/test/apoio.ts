import { fireEvent, screen, within } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import type { Squad } from '../src/services/api';

// "J51" é o primeiro jogador de R$ 5, "J52", o segundo, e assim por diante.
export const jogadores = [5, 4, 3, 2, 1].flatMap((valor) =>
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
export const CHAVE = 'football-squad-maker:squads';

/** API de mentira, com os squads guardados na memória. */
export const api = {
  salvos: [] as Squad[],
  envios: [] as unknown[],
  foraDoAr: false,
  buscar: jest.fn(),
};

export const responder = (corpo: unknown, status = 200) =>
  ({
    ok: status < 400,
    status,
    json: async () => corpo,
  }) as Response;

beforeEach(() => {
  api.salvos = [];
  api.envios = [];
  api.foraDoAr = false;
  localStorage.clear();

  api.buscar = jest.fn(async (endereco: string, { body }: RequestInit = {}) => {
    if (api.foraDoAr) throw new TypeError('Network request failed');
    const url = new URL(endereco);
    if (url.origin !== 'https://squad.teste') throw new Error(endereco);

    if (url.pathname === '/api/jogadores') return responder(montagem);
    if (body) {
      const { nome, jogadores: ids } = JSON.parse(body as string);
      api.envios.push({ nome, ids });
      const codigo = `codigo-${api.salvos.length + 1}`;
      const doSquad = jogadores.filter(({ id }) => ids.includes(id));
      api.salvos.unshift({ codigo, nome, total: 10, jogadores: doSquad });
      return responder({ codigo }, 201);
    }
    if (url.pathname === '/api/squads') {
      const codigos = url.searchParams.get('codigos')!.split(',');
      return responder(
        api.salvos.filter(({ codigo }) => codigos.includes(codigo)),
      );
    }
    const squad = api.salvos.find(
      ({ codigo }) => url.pathname === `/api/squads/${codigo}`,
    );
    return squad
      ? responder(squad)
      : responder({ mensagem: 'Squad não encontrado.' }, 404);
  });
  globalThis.fetch = api.buscar as unknown as typeof fetch;
});

afterEach(() => jest.restoreAllMocks());

export const abrir = (rota: string) =>
  renderRouter('./src/app', { initialUrl: rota });

export const placar = () => screen.getByTestId('placar');
export const faixa = (valor: number) => screen.getByTestId(`preco-${valor}`);
export const cartao = (nome: string) =>
  screen.getByRole('button', { name: new RegExp(`^${nome},`) });
export const salvar = () =>
  screen.getByRole('button', { name: 'Salvar squad' });
export const campoNome = () => screen.getByLabelText('Nome do squad');
export const tocar = (
  nome: string | RegExp,
  papel: 'button' | 'link' = 'button',
) => fireEvent.press(screen.getByRole(papel, { name: nome }));

export async function abrirMontagem() {
  await abrir('/criar-squad');
  await screen.findByTestId('placar');
}

export async function escolher(...nomes: string[]) {
  for (const nome of nomes) await fireEvent.press(cartao(nome));
}

/** Preços em que ainda dá para escolher alguém. */
export const liberados = () =>
  [5, 4, 3, 2, 1].filter((valor) =>
    within(faixa(valor))
      .getAllByRole('button', { selected: false })
      .some((botao) => !botao.props.accessibilityState?.disabled),
  );

export async function preencher(
  nome: string,
  ids = ['J11', 'J12', 'J13', 'J14', 'J15'],
) {
  await escolher(...ids);
  await fireEvent.changeText(campoNome(), nome);
}
