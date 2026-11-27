#!/usr/bin/env bash
# Go-live: avionflightreservation.com on existing aviosupportdesk edge nginx.
# Safe for other sites. Does not replace the app stack.
#
# Run as:
#   curl -fsSL URL -o /tmp/go-live-avion.sh
#   sed -i 's/\r$//' /tmp/go-live-avion.sh
#   bash /tmp/go-live-avion.sh
set -euo pipefail

APP="${APP:-/var/www/aviosupportdesk}"
RAW_CONF_URL="${RAW_CONF_URL:-https://raw.githubusercontent.com/sha713727-lab/AvionFlightReservation.0001/main/deploy/nginx/sites/avionflightreservation.conf}"
DOMAIN="avionflightreservation.com"

cd "$APP"

echo "==> backup nginx configs"
TS="$(date +%Y%m%d-%H%M%S)"
cp -a deploy/nginx/active.conf "deploy/nginx/active.conf.bak.go-live.$TS"
cp -a deploy/nginx/sites/enabled.conf "deploy/nginx/sites/enabled.conf.bak.go-live.$TS" 2>/dev/null || true

echo "==> download clean vhost from GitHub"
mkdir -p deploy/nginx/sites
curl -fsSL "$RAW_CONF_URL" -o /tmp/avionflightreservation.conf
sed -i 's/\r$//' /tmp/avionflightreservation.conf
grep -q 'listen \[::\]:80;' /tmp/avionflightreservation.conf
grep -q "server_name ${DOMAIN}" /tmp/avionflightreservation.conf
cp /tmp/avionflightreservation.conf deploy/nginx/sites/avionflightreservation.conf
echo "vhost ok ($(wc -l < deploy/nginx/sites/avionflightreservation.conf) lines)"

echo "==> inject vhost into active.conf (guaranteed load path)"
python3 - <<'PY'
from pathlib import Path

active = Path("deploy/nginx/active.conf")
vhost = Path("deploy/nginx/sites/avionflightreservation.conf").read_text()
# normalize newlines
vhost = vhost.replace("\r\n", "\n").replace("\r", "\n").strip() + "\n\n"
txt = active.read_text().replace("\r\n", "\n").replace("\r", "\n")

# strip any prior avion blocks
import re
txt = re.sub(
    r"\n# ---------- avionflightreservation\.com.*?(?=\n# ---------- |\n# Extra vhosts|\Z)",
    "\n",
    txt,
    flags=re.S,
)

marker = "# Extra vhosts for other sites"
if marker not in txt:
    raise SystemExit("marker missing in active.conf: " + marker)

# insert immediately before shared sites include marker
txt = txt.replace(marker, vhost + marker, 1)
active.write_text(txt)
print("injected into active.conf")

# also ensure sites include (harmless duplicate load if both present — avoid by
# making sure enabled.conf include exists for consistency with other tooling)
enabled = Path("deploy/nginx/sites/enabled.conf")
if enabled.exists():
    et = enabled.read_text().replace("\r\n", "\n").replace("\r", "\n")
    # remove any previous include lines for this file to avoid confusion
    lines = [
        ln
        for ln in et.splitlines()
        if "avionflightreservation.conf" not in ln and ln.strip() != "# avionflightreservation.com"
    ]
    enabled.write_text("\n".join(lines).rstrip() + "\n")
    print("removed nested include (using active.conf inject instead)")
PY

echo "==> prove cert exists"
test -f deploy/certbot/conf/live/avionflightreservation.com/fullchain.pem
test -f deploy/certbot/conf/live/avionflightreservation.com/privkey.pem
docker exec aviosupportdesk-nginx-1 test -f /etc/letsencrypt/live/avionflightreservation.com/fullchain.pem </dev/null

echo "==> nginx test + reload"
docker exec aviosupportdesk-nginx-1 nginx -t </dev/null
docker exec aviosupportdesk-nginx-1 nginx -s reload </dev/null

echo "==> confirm server_name is loaded"
LOADED="$(docker exec aviosupportdesk-nginx-1 nginx -T </dev/null 2>/dev/null | grep -c 'server_name avionflightreservation.com' || true)"
echo "loaded server_name hits: $LOADED"
if [ "$LOADED" -lt 1 ]; then
  echo "ERROR: nginx did not load avionflightreservation.com server blocks"
  exit 1
fi

echo "==> verify TLS SAN"
echo | openssl s_client -connect 127.0.0.1:443 -servername "$DOMAIN" 2>/dev/null \
  | openssl x509 -noout -subject -ext subjectAltName

echo "==> verify HTTP responses"
curl -Ik "https://${DOMAIN}/" | sed -n '1,20p'
curl -Ik "https://www.${DOMAIN}/" | sed -n '1,15p'

echo "==> DONE — open https://${DOMAIN}"
