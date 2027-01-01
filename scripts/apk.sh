#!/usr/bin/env bash
# Gera o APK no serviço do Expo e mostra o link para baixar. A chave de assinatura fica guardada lá.
# Pede o usuário e a senha do Expo a cada vez, e não guarda nenhum dos dois.
# Antes de gerar uma versão nova, aumente "version" e "versionCode" em mobile/app.json.
# Uso: ./scripts/apk.sh
set -euo pipefail
cd "$(dirname "$0")/.."

# O endereço fica gravado no app, então um APK com o site errado não serve para nada.
site=$(sed -n 's/.*"EXPO_PUBLIC_SITE_URL": "\([^"]*\)".*/\1/p' mobile/eas.json)
echo "Conferindo $site. Se o site estiver dormindo, leva cerca de um minuto."
if ! curl -fsS --max-time 90 "$site/api/jogadores" | grep -q '"jogadores"'; then
  echo "O site não respondeu. Publique-o antes, ou corrija o endereço em mobile/eas.json." >&2
  exit 1
fi

docker compose run --rm --no-deps -e EAS_NO_VCS=1 mobile sh -c '
  set -e
  [ -d node_modules ] || npm ci
  eas() { npx --yes eas-cli@28 "$@"; }
  eas login
  grep -q projectId app.json || eas init
  eas build --platform android --profile apk
'
