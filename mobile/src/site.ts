// O Expo troca esta variável pelo valor ao empacotar o app. Ela precisa ser lida assim, pelo nome completo.
const endereco = process.env.EXPO_PUBLIC_SITE_URL;

if (!endereco) {
  throw new Error(
    'Falta EXPO_PUBLIC_SITE_URL, o endereço do site. Rode o app por scripts/celular.sh.',
  );
}

/** Endereço do site, sem barra no fim. Dele saem a API e o link de cada squad. */
export const SITE = endereco.replace(/\/+$/, '');
