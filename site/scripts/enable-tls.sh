#!/usr/bin/env bash
# Emite o certificado Let's Encrypt e liga o HTTPS de cloister.caedral.com.
# Pré-requisito: registro DNS A  cloister.caedral.com -> 13.140.152.67  (somente DNS, sem proxy).
set -euo pipefail
HOST="${DEPLOY_HOST:-root@13.140.152.67}"
KEY="${DEPLOY_KEY:-$HOME/.ssh/id_ed25519_caedral_13_140_152_67}"
ssh -o IdentitiesOnly=yes -o BatchMode=yes -i "$KEY" "$HOST" 'bash -s' <<'REMOTE'
set -euo pipefail
D=cloister.caedral.com
certbot certonly --webroot -w /var/www/acme -d "$D" --non-interactive --agree-tos --register-unsafely-without-email --keep-until-expiring
cat > /etc/nginx/conf.d/$D.conf <<NGINX
server {
    listen 80;
    listen [::]:80;
    server_name $D;
    location ^~ /.well-known/acme-challenge/ { root /var/www/acme; }
    location / { return 301 https://$D\$request_uri; }
}
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name $D;
    ssl_certificate     /etc/letsencrypt/live/$D/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/$D/privkey.pem;
    include /etc/letsencrypt/options-ssl-nginx.conf;
    ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;
    add_header Strict-Transport-Security "max-age=31536000" always;
    add_header X-Frame-Options SAMEORIGIN always;
    add_header X-Content-Type-Options nosniff always;
    add_header Referrer-Policy strict-origin-when-cross-origin always;
    root /var/www/cloister-site/current;
    index index.html;
    error_page 404 /404.html;
}
NGINX
nginx -t
systemctl reload nginx
echo "HTTPS ligado"
REMOTE
