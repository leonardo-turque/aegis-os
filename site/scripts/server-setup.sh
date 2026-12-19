#!/usr/bin/env bash
# Prepara o servidor para cloister.caedral.com (idempotente): pasta de releases e vhost HTTP no nginx.
# O HTTPS é ligado depois, por scripts/enable-tls.sh, quando o registro DNS já existir.
set -euo pipefail
HOST="${DEPLOY_HOST:-root@13.140.152.67}"
KEY="${DEPLOY_KEY:-$HOME/.ssh/id_ed25519_caedral_13_140_152_67}"
ssh -o IdentitiesOnly=yes -o BatchMode=yes -i "$KEY" "$HOST" 'bash -s' <<'REMOTE'
set -euo pipefail
mkdir -p /var/www/cloister-site/releases /var/www/acme
if [ ! -e /var/www/cloister-site/current ]; then
  mkdir -p /var/www/cloister-site/releases/empty && echo '<!doctype html><title>Cloister</title>' > /var/www/cloister-site/releases/empty/index.html
  ln -sfn releases/empty /var/www/cloister-site/current
fi
CONF=/etc/nginx/conf.d/cloister.caedral.com.conf
if [ ! -e "$CONF" ]; then
cat > "$CONF" <<'NGINX'
# Cloister — cloister.caedral.com (site estático). HTTPS é adicionado por enable-tls.sh.
server {
    listen 80;
    listen [::]:80;
    server_name cloister.caedral.com;

    location ^~ /.well-known/acme-challenge/ { root /var/www/acme; }

    root /var/www/cloister-site/current;
    index index.html;
    error_page 404 /404.html;
    add_header X-Content-Type-Options nosniff always;
    add_header Referrer-Policy strict-origin-when-cross-origin always;
}
NGINX
fi
nginx -t
systemctl reload nginx
echo "servidor pronto"
REMOTE
