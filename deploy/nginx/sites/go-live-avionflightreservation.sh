#!/usr/bin/env bash
# Go-live: avionflightreservation.com on existing aviosupportdesk edge nginx.
# Safe for other sites. Does not replace the app stack.
set -euo pipefail

APP="${APP:-/var/www/aviosupportdesk}"
RAW_CONF_URL="${RAW_CONF_URL:-https://raw.githubusercontent.com/sha713727-lab/AvionFlightReservation.0001/main/deploy/nginx/sites/avionflightreservation.conf}"
DOMAIN="avionflightreservation.com"

cd "$APP"

echo "==> backup nginx configs"
TS="$(date +%Y%m%d-%H%M%S)"
cp -a deploy/nginx/active.conf "deploy/nginx/active.conf.bak.go-live.$TS"
cp -a deploy/nginx/sites/enabled.conf "deploy/nginx/sites/enabled.conf.bak.go-live.$TS"

echo "==> remove broken/partial avion blocks from active.conf"
python3 - <<'PY'
from pathlib import Path
import re
p = Path("deploy/nginx/active.conf")
t = p.read_text()
t2 = re.sub(
    r"\n# ---------- avionflightreservation\.com.*?(?=\n# ---------- |\n# Extra vhosts|\Z)",
    "\n",
    t,
    flags=re.S,
)
p.write_text(t2)
print("active.conf cleaned")
PY

echo "==> download clean vhost from GitHub"
mkdir -p deploy/nginx/sites
curl -fsSL "$RAW_CONF_URL" -o deploy/nginx/sites/avionflightreservation.conf
# sanity: must contain listen [::]:80;
grep -q 'listen \[::\]:80;' deploy/nginx/sites/avionflightreservation.conf
grep -q "server_name ${DOMAIN}" deploy/nginx/sites/avionflightreservation.conf
echo "vhost ok ($(wc -l < deploy/nginx/sites/avionflightreservation.conf) lines)"
head -n 6 deploy/nginx/sites/avionflightreservation.conf

echo "==> ensure include in enabled.conf"
python3 - <<'PY'
from pathlib import Path
p = Path("deploy/nginx/sites/enabled.conf")
t = p.read_text()
inc = "include /etc/nginx/conf.d/sites/avionflightreservation.conf;"
if inc not in t:
    p.write_text(t.rstrip() + "\n\n# avionflightreservation.com\n" + inc + "\n")
    print("include added")
else:
    print("include already present")
PY

echo "==> prove cert exists for nginx"
test -f deploy/certbot/conf/live/avionflightreservation.com/fullchain.pem
test -f deploy/certbot/conf/live/avionflightreservation.com/privkey.pem
docker exec aviosupportdesk-nginx-1 sh -c 'test -f /etc/letsencrypt/live/avionflightreservation.com/fullchain.pem'

echo "==> nginx test + reload"
# IMPORTANT: stdin must be /dev/null so `curl | bash` does not get consumed by docker exec.
docker exec aviosupportdesk-nginx-1 nginx -t </dev/null
docker exec aviosupportdesk-nginx-1 nginx -s reload </dev/null

echo "==> verify TLS SAN"
echo | openssl s_client -connect 127.0.0.1:443 -servername "$DOMAIN" 2>/dev/null \
  | openssl x509 -noout -subject -ext subjectAltName

echo "==> verify HTTP responses"
curl -Ik "https://${DOMAIN}/" | sed -n '1,20p'
curl -Ik "https://www.${DOMAIN}/" | sed -n '1,15p'

echo "==> DONE — open https://${DOMAIN}"
