#!/usr/bin/env bash
# Publica o site do Cloister em cloister.caedral.com: build, envio para uma pasta de versão
# nova no servidor e troca do atalho "current" (troca instantânea).
#
#   npm run deploy                 publica a versão atual
#   npm run deploy -- rollback     volta para a versão anterior
#
# Servidor e chave são os mesmos do site da Caedral. O nginx serve /var/www/cloister-site/current.
set -euo pipefail

HOST="${DEPLOY_HOST:-root@13.140.152.67}"
KEY="${DEPLOY_KEY:-$HOME/.ssh/id_ed25519_caedral_13_140_152_67}"
BASE="/var/www/cloister-site"
URL="${DEPLOY_URL:-http://cloister.caedral.com/}"
SSH=(ssh -o IdentitiesOnly=yes -o BatchMode=yes -i "$KEY" "$HOST")

if [[ "${1:-}" == "rollback" ]]; then
  "${SSH[@]}" "set -e; cd $BASE; cur=\$(readlink current); prev=\$(ls -1d releases/* | grep -vx \"\$cur\" | tail -1); [ -n \"\$prev\" ] || { echo 'Nenhuma versão anterior.'; exit 1; }; ln -sfn \"\$prev\" current.tmp && mv -T current.tmp current; echo \"No ar agora: \$prev\""
  exit 0
fi

cd "$(dirname "$0")/.."
npm run build
release="$(date +%Y%m%d-%H%M%S)"
"${SSH[@]}" "mkdir -p $BASE/releases/$release"
rsync -az --delete --chmod=D755,F644 -e "ssh -o IdentitiesOnly=yes -o BatchMode=yes -i $KEY" dist/ "$HOST:$BASE/releases/$release/"
"${SSH[@]}" "set -e; cd $BASE; ln -sfn releases/$release current.tmp && mv -T current.tmp current; ls -1d releases/* | head -n -5 | xargs -r rm -rf; echo \"No ar agora: releases/$release\""
curl -fsS -o /dev/null -w "$URL respondeu %{http_code}\n" "$URL" || echo "Aviso: $URL não respondeu (DNS ainda não criado?)"
