#!/usr/bin/env bash
# Abre o app no celular, pelo Expo Go. O celular precisa estar na mesma rede deste computador, que pode usar cabo.
# Enquanto roda, o site de desenvolvimento e o Metro ficam visíveis nessa rede, sem senha. Ctrl+C fecha o acesso.
# Uso: ./scripts/celular.sh
# Se o IP encontrado estiver errado: IP_NA_REDE=192.168.0.10 ./scripts/celular.sh
set -euo pipefail
cd "$(dirname "$0")/.."

ip="${IP_NA_REDE:-$(ip -4 route get 1.1.1.1 | sed -n 's/.* src \([0-9.]*\).*/\1/p')}"
[ -n "$ip" ] || { echo "Não achei o IP deste computador. Informe em IP_NA_REDE." >&2; exit 1; }

site_no_ar=$(docker compose ps -q --status running front)

ao_sair() {
  echo "Fechando o acesso pela rede..."
  # Sem IP_NA_REDE, a porta do site volta a atender só neste computador.
  if [ -n "$site_no_ar" ]; then
    env -u IP_NA_REDE docker compose up -d front
  else
    docker compose stop front api db
  fi
}
trap ao_sair EXIT

export IP_NA_REDE="$ip"
docker compose up -d front
echo "Site e app visíveis em $ip, só enquanto este script rodar. Use uma rede de confiança."
echo "Para testar a conexão, abra http://$ip:${PORTA_FRONT:-5173} no navegador do celular: o site tem que aparecer."
echo "Quando o QR code aparecer, leia com o Expo Go."
docker compose run --rm --service-ports mobile
