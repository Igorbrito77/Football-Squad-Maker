#!/usr/bin/env bash
# Verificação completa, em container: formatação, lint, tipos, build e testes. As etapas rodam em paralelo.
# Uso: ./scripts/check.sh [api|front]
# Os testes da API usam o serviço db-teste, um banco na memória que sobe e some aqui. O de desenvolvimento não é tocado.
set -uo pipefail
cd "$(dirname "$0")/.."

alvo="${1:-tudo}"
case "$alvo" in tudo | api | front) ;; *) echo "Uso: $0 [api|front]" >&2; exit 2 ;; esac

docker compose config -q || exit 1

logs=$(mktemp -d)
ao_sair() {
  rm -rf "$logs"
  [ "$alvo" = front ] || docker compose --profile teste rm -sf db-teste >/dev/null 2>&1
}
trap ao_sair EXIT
nomes=()
pids=()

etapa() { # etapa <nome> <serviço> <comando>
  docker compose run --rm -T --no-deps "$2" sh -c "$3" >"$logs/$1" 2>&1 </dev/null &
  nomes+=("$1")
  pids+=($!)
}

# Antes das etapas, para duas não instalarem na mesma pasta ao mesmo tempo.
for app in api front; do
  [ "$alvo" != tudo ] && [ "$alvo" != "$app" ] && continue
  [ -d "$app/node_modules" ] || docker compose run --rm -T --no-deps "$app" npm ci || exit 1
done

if [ "$alvo" != front ]; then
  docker compose --profile teste up -d --wait db-teste >"$logs/db-teste" 2>&1 ||
    { cat "$logs/db-teste" >&2; echo "O banco de teste não subiu" >&2; exit 1; }
  etapa api-lint api "npm run format:check && npm run lint && npm run typecheck"
  etapa api-testes api "npm test"
fi
if [ "$alvo" != api ]; then
  etapa front-lint front "npm run format:check && npm run lint && npm run typecheck"
  etapa front-build front "npm run build"
  etapa front-testes front "npm test"
fi

falhas=0
for i in "${!pids[@]}"; do
  if wait "${pids[$i]}"; then
    echo "OK     ${nomes[$i]}"
  else
    falhas=$((falhas + 1))
    echo "FALHOU ${nomes[$i]}"
    tail -n 60 "$logs/${nomes[$i]}" | sed 's/^/       /'
  fi
done
exit $((falhas > 0))
