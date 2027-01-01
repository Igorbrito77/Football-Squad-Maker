// Roda antes de o código do app ser carregado.
process.env.EXPO_PUBLIC_SITE_URL = 'https://squad.teste';

// O localStorage do app usa o SQLite do celular, que não existe aqui.
jest.mock('expo-sqlite/localStorage/install', () => {});

const guardado = new Map<string, string>();
Object.defineProperty(globalThis, 'localStorage', {
  value: {
    getItem: (chave: string) => guardado.get(chave) ?? null,
    setItem: (chave: string, valor: string) => void guardado.set(chave, valor),
    clear: () => guardado.clear(),
  },
});
