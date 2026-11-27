#!/usr/bin/env bash
# Point avionflightreservation.com at avion-frontend / avion-backend via a dedicated include.
set -euo pipefail

EDGE="${EDGE:-/var/www/aviosupportdesk}"
APP="${APP:-/var/www/avionflightreservation}"
DOMAIN="avionflightreservation.com"
CONF_NAME="avionflightreservation.conf"

echo "==> containers / networks"
docker ps --format 'table {{.Names}}\t{{.Status}}\t{{.Networks}}' | grep -E 'NAMES|avion-|aviosupportdesk-nginx' || true
docker network connect web avion-frontend 2>/dev/null || true
docker network connect web avion-backend 2>/dev/null || true

echo "==> edge can reach new stack?"
docker exec aviosupportdesk-nginx-1 wget -qO- --timeout=3 http://avion-backend:4100/api/v1/health; echo
docker exec aviosupportdesk-nginx-1 wget -qO- --timeout=3 http://avion-frontend:3100/ >/dev/null && echo 'frontend OK'

echo "==> install dedicated vhost file"
mkdir -p "$EDGE/deploy/nginx/sites"
cp "$APP/deploy/nginx/sites/$CONF_NAME" "$EDGE/deploy/nginx/sites/$CONF_NAME"
sed -i 's/\r$//' "$EDGE/deploy/nginx/sites/$CONF_NAME"
grep -q 'avion-frontend:3100' "$EDGE/deploy/nginx/sites/$CONF_NAME"
grep -q 'avion-backend:4100' "$EDGE/deploy/nginx/sites/$CONF_NAME"

echo "==> strip inline avion blocks from active.conf; use include only"
cp -a "$EDGE/deploy/nginx/active.conf" "$EDGE/deploy/nginx/active.conf.bak.include.$(date +%Y%m%d-%H%M%S)"
python3 - <<'PY'
from pathlib import Path

active = Path("/var/www/aviosupportdesk/deploy/nginx/active.conf")
lines = active.read_text().replace("\r\n", "\n").replace("\r", "\n").splitlines(True)
out = []
i = 0
skipping = False
brace = 0
while i < len(lines):
    line = lines[i]
    # Drop previous include lines for this site
    if "avionflightreservation.conf" in line:
        i += 1
        continue
    if line.strip() == "# avionflightreservation.com":
        i += 1
        continue
    # Start skipping an inline avion server group (comment header)
    if "avionflightreservation.com" in line and line.lstrip().startswith("#"):
        skipping = True
        i += 1
        continue
    if skipping:
        # stop skipping at next top-level site header or Extra vhosts marker
        if line.startswith("# ----------") or line.startswith("# Extra vhosts"):
            skipping = False
            # fall through to keep this line
        else:
            i += 1
            continue
    # Drop any server block whose server_name mentions the domain
    if line.lstrip().startswith("server {"):
        block = [line]
        brace = line.count("{") - line.count("}")
        j = i + 1
        while j < len(lines) and brace > 0:
            block.append(lines[j])
            brace += lines[j].count("{") - lines[j].count("}")
            j += 1
        blob = "".join(block)
        if "avionflightreservation.com" in blob:
            i = j
            continue
        out.extend(block)
        i = j
        continue
    out.append(line)
    i += 1

text = "".join(out)
inc = "include /etc/nginx/conf.d/sites/avionflightreservation.conf;\n"
marker = "# Extra vhosts for other sites"
if marker in text:
    text = text.replace(marker, inc + "\n" + marker, 1)
elif "include /etc/nginx/conf.d/sites/enabled.conf;" in text:
    text = text.replace(
        "include /etc/nginx/conf.d/sites/enabled.conf;",
        inc + "include /etc/nginx/conf.d/sites/enabled.conf;",
        1,
    )
else:
    text = text.rstrip() + "\n\n" + inc

# de-dupe include
seen = False
final = []
for line in text.splitlines(True):
    if "avionflightreservation.conf" in line and "include" in line:
        if seen:
            continue
        seen = True
    final.append(line)
active.write_text("".join(final))
print("active.conf cleaned; include installed:", seen)
PY

echo "==> nginx inside container must see the file"
docker exec aviosupportdesk-nginx-1 sh -c 'grep -n avion-frontend /etc/nginx/conf.d/sites/avionflightreservation.conf | head'
docker exec aviosupportdesk-nginx-1 sh -c 'grep -n avionflightreservation.conf /etc/nginx/conf.d/default.conf | head'

docker exec aviosupportdesk-nginx-1 nginx -t </dev/null
docker exec aviosupportdesk-nginx-1 nginx -s reload </dev/null

echo "==> local SNI cert check"
echo | openssl s_client -connect 127.0.0.1:443 -servername "$DOMAIN" 2>/dev/null | openssl x509 -noout -subject -ext subjectAltName

echo "==> IPv4 verify (bypass IPv6 ambiguity)"
curl -4 -fsS "https://${DOMAIN}/api/v1/health"; echo
curl -4 -Ik --resolve "${DOMAIN}:443:127.0.0.1" "https://${DOMAIN}/" | sed -n '1,20p'

echo "==> DONE"
