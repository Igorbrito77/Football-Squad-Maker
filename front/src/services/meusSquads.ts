// Sem login, o navegador guarda só os códigos dos squads salvos nele (RN13).
const CHAVE = 'football-squad-maker:squads';
const MAXIMO = 20;

/** Códigos do mais novo para o mais antigo. */
export function lerCodigos(): string[] {
  try {
    const codigos: unknown = JSON.parse(localStorage.getItem(CHAVE) ?? '[]');
    return Array.isArray(codigos)
      ? codigos.filter((codigo) => typeof codigo === 'string')
      : [];
  } catch {
    return [];
  }
}

export function guardarCodigo(codigo: string) {
  try {
    const codigos = [codigo, ...lerCodigos()].slice(0, MAXIMO);
    localStorage.setItem(CHAVE, JSON.stringify(codigos));
  } catch {
    // Navegador sem armazenamento: o squad continua acessível pelo link.
  }
}
