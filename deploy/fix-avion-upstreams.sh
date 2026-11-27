#!/usr/bin/env bash
# Force avionflightreservation.com nginx vhost onto avion-frontend / avion-backend.
set -euo pipefail

EDGE="${EDGE:-/var/www/aviosupportdesk}"
APP="${APP:-/var/www/avionflightreservation}"
DOMAIN="avionflightreservation.com"

echo "==> containers"
docker ps --format 'table {{.Names}}\t{{.Status}}\t{{.Networks}}' | grep -E 'NAMES|avion-|aviosupportdesk-nginx' || true

echo "==> can edge nginx resolve new stack?"
docker exec aviosupportdesk-nginx-1 wget -qO- --timeout=3 http://avion-frontend:3100/ >/dev/null && echo 'avion-frontend: OK' || echo 'avion-frontend: FAIL'
docker exec aviosupportdesk-nginx-1 wget -qO- --timeout=3 http://avion-backend:4100/api/v1/health && echo || echo 'avion-backend: FAIL'

echo "==> rewrite vhost in active.conf"
cp -a "$EDGE/deploy/nginx/active.conf" "$EDGE/deploy/nginx/active.conf.bak.upstream.$(date +%Y%m%d-%H%M%S)"
cp "$APP/deploy/nginx/sites/avionflightreservation.conf" "$EDGE/deploy/nginx/sites/avionflightreservation.conf"
sed -i 's/\r$//' "$EDGE/deploy/nginx/sites/avionflightreservation.conf"

python3 - <<'PY'
from pathlib import Path
import re
edge = Path("/var/www/aviosupportdesk")
active = edge / "deploy/nginx/active.conf"
vhost_path = edge / "deploy/nginx/sites/avionflightreservation.conf"
vhost = vhost_path.read_text().replace("\r\n", "\n").replace("\r", "\n").strip() + "\n\n"
if "avion-frontend:3100" not in vhost or "avion-backend:4100" not in vhost:
    raise SystemExit("vhost file missing new upstreams")
txt = active.read_text().replace("\r\n", "\n").replace("\r", "\n")
# Remove EVERY prior avionflightreservation server group (any comment variant)
txt = re.sub(
    r"\n# -+ avionflightreservation\.com.*?(?=\n# -+ |\n# Extra vhosts|\Z)",
    "\n",
    txt,
    flags=re.S,
)
# Also strip any leftover server_name blocks for the domain that lost their header
while True:
    m = re.search(
        r"\nserver \{[^{}]*server_name[^{}]*avionflightreservation\.com[^{}]*(?:\{[^{}]*\}[^{}]*)*\}",
        txt,
        flags=re.S,
    )
    if not m:
        break
    txt = txt[: m.start()] + "\n" + txt[m.end() :]

marker = "# Extra vhosts for other sites"
if marker not in txt:
    raise SystemExit("marker missing")
# Put NEW vhost FIRST among listen 443 hosts so it cannot lose to an older duplicate
# Insert right after the file's initial comments if marker exists — still before Extra vhosts.
txt = txt.replace(marker, vhost + marker, 1)
active.write_text(txt)
print("wrote active.conf")
print("proxy targets:", "avion-frontend" in txt and "avion-backend" in txt)
for line in txt.splitlines():
    if "avionflightreservation" in line or "avion-frontend" in line or "avion-backend" in line:
        print(" ", line)
PY

# Ensure new stack is on external web network (nginx DNS)
docker network connect web avion-frontend 2>/dev/null || true
docker network connect web avion-backend 2>/dev/null || true

docker exec aviosupportdesk-nginx-1 nginx -t </dev/null
docker exec aviosupportdesk-nginx-1 nginx -s reload </dev/null

echo "==> verify API is NEW stack (must NOT mention redis)"
curl -fsS "https://${DOMAIN}/api/v1/health"; echo
echo "==> verify homepage headers"
curl -Ik "https://${DOMAIN}/" | sed -n '1,25p'
echo "==> DONE"
