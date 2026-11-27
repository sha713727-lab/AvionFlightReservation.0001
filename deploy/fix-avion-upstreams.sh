#!/usr/bin/env bash
# Nuclear fix: write a pure-LF vhost, append include in enabled.conf, force-recreate nginx.
set -euo pipefail

EDGE=/var/www/aviosupportdesk
APP=/var/www/avionflightreservation
DOMAIN=avionflightreservation.com

docker network connect web avion-frontend 2>/dev/null || true
docker network connect web avion-backend 2>/dev/null || true

echo "==> rewrite pure-LF vhost (no CR, no BOM)"
python3 - <<'PY'
from pathlib import Path
conf = r'''# avionflightreservation.com
server {
    listen 80;
    listen [::]:80;
    server_name avionflightreservation.com www.avionflightreservation.com;
    location ^~ /.well-known/acme-challenge/ {
        root /var/www/certbot;
        default_type text/plain;
    }
    location / {
        return 301 https://avionflightreservation.com$request_uri;
    }
}
server {
    listen 443 ssl;
    listen [::]:443 ssl;
    http2 on;
    server_name www.avionflightreservation.com;
    ssl_certificate /etc/letsencrypt/live/avionflightreservation.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/avionflightreservation.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    return 301 https://avionflightreservation.com$request_uri;
}
server {
    listen 443 ssl;
    listen [::]:443 ssl;
    http2 on;
    server_name avionflightreservation.com;
    ssl_certificate /etc/letsencrypt/live/avionflightreservation.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/avionflightreservation.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    client_max_body_size 65m;
    location /api/ {
        proxy_pass http://avion-backend:4100;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-Host $host;
    }
    location ^~ /media/ {
        proxy_pass http://avion-backend:4100;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-Host $host;
    }
    location /_next/static/ {
        proxy_pass http://avion-frontend:3100;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        expires 1y;
        add_header Cache-Control "public, max-age=31536000, immutable" always;
        access_log off;
    }
    location / {
        proxy_pass http://avion-frontend:3100;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-Host $host;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
'''
path = Path('/var/www/aviosupportdesk/deploy/nginx/sites/avionflightreservation.conf')
# write via temp+replace inside the directory mount (safe)
tmp = path.with_suffix('.conf.tmp')
tmp.write_text(conf, encoding='ascii', newline='\n')
tmp.replace(path)
raw = path.read_bytes()
assert b'\r' not in raw, 'CR still present'
assert b'server_name avionflightreservation.com;' in raw
print('vhost bytes', len(raw))
print(path.read_text().splitlines()[0:6])
PY

echo "==> show hidden chars on server_name lines"
docker exec aviosupportdesk-nginx-1 sh -c "grep -n server_name /etc/nginx/conf.d/sites/avionflightreservation.conf | cat -A"

echo "==> cert files in nginx"
docker exec aviosupportdesk-nginx-1 sh -c 'ls -la /etc/letsencrypt/live/avionflightreservation.com/'

echo "==> enabled.conf include"
python3 - <<'PY'
from pathlib import Path
p = Path('/var/www/aviosupportdesk/deploy/nginx/sites/enabled.conf')
text = p.read_text(encoding='utf-8').replace('\r\n','\n').replace('\r','\n')
lines = [ln for ln in text.splitlines() if 'avionflightreservation.conf' not in ln and ln.strip() != '# avionflightreservation.com' and 'new stack on web' not in ln]
lines += ['', '# avionflightreservation.com', 'include /etc/nginx/conf.d/sites/avionflightreservation.conf;', '']
data = '\n'.join(lines)
with p.open('r+', encoding='utf-8', newline='\n') as f:
    f.seek(0); f.write(data); f.truncate()
print('tail enabled.conf:')
print('\n'.join(p.read_text().splitlines()[-6:]))
PY

echo "==> dump HTTPS server block from nginx -T"
docker exec aviosupportdesk-nginx-1 sh -c "nginx -T 2>/dev/null" | awk '
  /server_name avionflightreservation.com;/ && !seen++ {grab=1}
  grab {print}
  grab && /^}/ {exit}
'

echo "==> force-recreate nginx"
cd "$EDGE"
docker compose -f docker-compose.prod.yml --env-file deploy/.env.production up -d --force-recreate --no-deps nginx </dev/null
sleep 3
docker exec aviosupportdesk-nginx-1 nginx -t </dev/null

echo "==> who owns :443"
ss -tlnp | grep -E ':443|:80' || netstat -tlnp | grep -E ':443|:80' || true

echo "==> SNI"
echo | openssl s_client -connect 127.0.0.1:443 -servername "$DOMAIN" 2>/dev/null | openssl x509 -noout -subject -ext subjectAltName

echo "==> curl"
curl -4 -vk --resolve "${DOMAIN}:443:127.0.0.1" "https://${DOMAIN}/api/v1/health" 2>&1 | sed -n '1,40p'

echo "==> DONE"
