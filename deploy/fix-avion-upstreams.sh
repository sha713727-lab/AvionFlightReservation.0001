#!/usr/bin/env bash
# Load avionflightreservation.com via sites/enabled.conf (directory mount = reliable).
# active.conf is a single-file bind mount and often keeps a stale inode after rewrites.
set -euo pipefail

EDGE="${EDGE:-/var/www/aviosupportdesk}"
APP="${APP:-/var/www/avionflightreservation}"
DOMAIN="avionflightreservation.com"

docker network connect web avion-frontend 2>/dev/null || true
docker network connect web avion-backend 2>/dev/null || true

echo "==> install vhost into sites/ (directory mount)"
cp "$APP/deploy/nginx/sites/avionflightreservation.conf" "$EDGE/deploy/nginx/sites/avionflightreservation.conf"
sed -i 's/\r$//' "$EDGE/deploy/nginx/sites/avionflightreservation.conf"
grep -q 'proxy_pass http://avion-frontend:3100;' "$EDGE/deploy/nginx/sites/avionflightreservation.conf"
grep -q 'proxy_pass http://avion-backend:4100;' "$EDGE/deploy/nginx/sites/avionflightreservation.conf"

echo "==> strip any inline avion server blocks from active.conf (same-inode write)"
python3 - <<'PY'
from pathlib import Path

def strip_avion(text: str) -> str:
    lines = text.replace("\r\n", "\n").replace("\r", "\n").splitlines(True)
    out = []
    i = 0
    skipping = False
    while i < len(lines):
        line = lines[i]
        if "avionflightreservation.conf" in line and "include" in line:
            i += 1
            continue
        if line.strip() in ("# avionflightreservation.com",):
            i += 1
            continue
        if line.lstrip().startswith("#") and "avionflightreservation.com" in line:
            skipping = True
            i += 1
            continue
        if skipping:
            if line.startswith("# ----------") or line.startswith("# Extra vhosts"):
                skipping = False
            else:
                i += 1
                continue
        if line.lstrip().startswith("server {"):
            block = [line]
            brace = line.count("{") - line.count("}")
            j = i + 1
            while j < len(lines) and brace > 0:
                block.append(lines[j])
                brace += lines[j].count("{") - lines[j].count("}")
                j += 1
            if "avionflightreservation.com" in "".join(block):
                i = j
                continue
            out.extend(block)
            i = j
            continue
        out.append(line)
        i += 1
    return "".join(out)

path = Path("/var/www/aviosupportdesk/deploy/nginx/active.conf")
text = strip_avion(path.read_text())
# same-inode truncate write (critical for file bind mounts)
with path.open("r+", encoding="utf-8", newline="\n") as f:
    f.seek(0)
    f.write(text)
    f.truncate()
print("active.conf stripped, bytes", path.stat().st_size)
PY

echo "==> ensure include in enabled.conf (directory mount — always visible)"
python3 - <<'PY'
from pathlib import Path
p = Path("/var/www/aviosupportdesk/deploy/nginx/sites/enabled.conf")
text = p.read_text().replace("\r\n", "\n").replace("\r", "\n")
lines = [ln for ln in text.splitlines() if "avionflightreservation.conf" not in ln and ln.strip() != "# avionflightreservation.com"]
lines.append("")
lines.append("# avionflightreservation.com — new stack on web network")
lines.append("include /etc/nginx/conf.d/sites/avionflightreservation.conf;")
lines.append("")
new = "\n".join(lines)
with p.open("r+", encoding="utf-8", newline="\n") as f:
    f.seek(0)
    f.write(new)
    f.truncate()
print("enabled.conf include ready")
print(p.read_text()[-400:])
PY

echo "==> prove container sees include"
docker exec aviosupportdesk-nginx-1 sh -c 'tail -n 8 /etc/nginx/conf.d/sites/enabled.conf'
docker exec aviosupportdesk-nginx-1 sh -c 'nginx -T 2>/dev/null | grep -n "server_name avionflightreservation.com" | head'

echo "==> restart nginx container so file mounts remount cleanly"
cd /var/www/aviosupportdesk
docker compose -f docker-compose.prod.yml --env-file deploy/.env.production up -d nginx </dev/null
sleep 2

docker exec aviosupportdesk-nginx-1 nginx -t </dev/null
# already started fresh; reload anyway
docker exec aviosupportdesk-nginx-1 nginx -s reload </dev/null 2>/dev/null || true

echo "==> SNI must be avionflightreservation.com"
echo | openssl s_client -connect 127.0.0.1:443 -servername "$DOMAIN" 2>/dev/null | openssl x509 -noout -subject -ext subjectAltName

echo "==> health + homepage"
curl -4 -fsS --resolve "${DOMAIN}:443:127.0.0.1" "https://${DOMAIN}/api/v1/health"; echo
curl -4 -Ik --resolve "${DOMAIN}:443:127.0.0.1" "https://${DOMAIN}/" | sed -n '1,20p'

echo "==> DONE"
