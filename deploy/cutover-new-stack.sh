#!/usr/bin/env bash
# Deploy AvionFlightReservation.0001 as a parallel Docker stack and point
# avionflightreservation.com at it. Leaves /var/www/aviosupportdesk (other sites) alone.
#
#   curl -fsSL URL -o /tmp/cutover-new-stack.sh
#   sed -i 's/\r$//' /tmp/cutover-new-stack.sh
#   bash /tmp/cutover-new-stack.sh
set -euo pipefail

APP="${APP:-/var/www/avionflightreservation}"
EDGE="${EDGE:-/var/www/aviosupportdesk}"
REPO_URL="${REPO_URL:-https://github.com/sha713727-lab/AvionFlightReservation.0001.git}"
BRANCH="${BRANCH:-main}"
DOMAIN="avionflightreservation.com"

echo "==> ensure docker network web exists"
docker network inspect web >/dev/null 2>&1 || docker network create web

echo "==> sync code into $APP"
if [ -d "$APP/.git" ]; then
  git -C "$APP" fetch origin "$BRANCH"
  git -C "$APP" reset --hard "origin/$BRANCH"
else
  rm -rf "$APP"
  git clone --branch "$BRANCH" --depth 1 "$REPO_URL" "$APP"
fi
cd "$APP"

echo "==> ensure production env"
mkdir -p deploy
if [ ! -f deploy/.env.production ]; then
  PW="$(openssl rand -base64 24 | tr -d '\n=/+' | cut -c1-28)"
  SECRET="$(openssl rand -base64 48 | tr -d '\n=/+' | cut -c1-48)"
  ADMIN_PW="${SEED_ADMIN_PASSWORD:-$(openssl rand -base64 18 | tr -d '\n=/+' | cut -c1-16)!A}"
  cat > deploy/.env.production <<EOF
NODE_ENV=production
POSTGRES_USER=avio
POSTGRES_PASSWORD=${PW}
POSTGRES_DB=avio_support
HOST=0.0.0.0
PORT=4100
LOG_LEVEL=info
DB_POOL_MAX=10
DATABASE_URL=postgresql://avio:${PW}@postgres:5432/avio_support
CORS_ORIGINS=https://${DOMAIN},https://www.${DOMAIN}
TRUST_PROXY_HOPS=1
IP_HASH_SECRET=${SECRET}
ADMIN_SESSION_HOURS=8
MEDIA_DIR=/app/uploads
MEDIA_MAX_IMAGE_MB=12
MEDIA_MAX_VIDEO_MB=60
NEXT_PUBLIC_SITE_URL=https://${DOMAIN}
API_INTERNAL_URL=http://avion-backend:4100
SEED_ADMIN_EMAIL=${SEED_ADMIN_EMAIL:-admin@${DOMAIN}}
SEED_ADMIN_PASSWORD=${ADMIN_PW}
EOF
  chmod 600 deploy/.env.production
  echo "CREATED deploy/.env.production"
  echo "ADMIN_EMAIL=$(grep ^SEED_ADMIN_EMAIL= deploy/.env.production | cut -d= -f2-)"
  echo "ADMIN_PASSWORD=$(grep ^SEED_ADMIN_PASSWORD= deploy/.env.production | cut -d= -f2-)"
else
  echo "using existing deploy/.env.production"
fi

# Export for compose variable interpolation
set -a
# shellcheck disable=SC1091
source deploy/.env.production
set +a

echo "==> clear stale named containers (if any)"
docker rm -f avion-postgres avion-migrate avion-seed avion-backend avion-frontend 2>/dev/null || true

echo "==> build + start new stack"
docker compose -f docker-compose.prod.yml --env-file deploy/.env.production up -d --build postgres migrate backend frontend

echo "==> seed content + admin (safe to re-run; skips existing keys)"
docker compose -f docker-compose.prod.yml --env-file deploy/.env.production --profile seed run --rm seed || true

echo "==> wait for backend health"
for i in $(seq 1 60); do
  if docker exec avion-backend node -e "fetch('http://127.0.0.1:4100/api/v1/health').then((r)=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))" </dev/null; then
    echo "backend healthy"
    break
  fi
  sleep 2
  if [ "$i" -eq 60 ]; then
    echo "backend failed health check"
    docker logs avion-backend --tail 80 || true
    exit 1
  fi
done

echo "==> point edge nginx at new stack"
test -d "$EDGE/deploy/nginx"
cp -a "$EDGE/deploy/nginx/active.conf" "$EDGE/deploy/nginx/active.conf.bak.cutover.$(date +%Y%m%d-%H%M%S)"
cp "$APP/deploy/nginx/sites/avionflightreservation.conf" "$EDGE/deploy/nginx/sites/avionflightreservation.conf"
sed -i 's/\r$//' "$EDGE/deploy/nginx/sites/avionflightreservation.conf"

python3 - <<PY
from pathlib import Path
import re
edge = Path("$EDGE")
active = edge / "deploy/nginx/active.conf"
vhost = (edge / "deploy/nginx/sites/avionflightreservation.conf").read_text().replace("\r\n","\n").replace("\r","\n").strip() + "\n\n"
txt = active.read_text().replace("\r\n","\n").replace("\r","\n")
txt = re.sub(
    r"\n# ---------- avionflightreservation\.com.*?(?=\n# ---------- |\n# Extra vhosts|\Z)",
    "\n",
    txt,
    flags=re.S,
)
marker = "# Extra vhosts for other sites"
if marker not in txt:
    raise SystemExit("marker missing in active.conf")
active.write_text(txt.replace(marker, vhost + marker, 1))
print("active.conf updated for new upstreams")
# drop nested include if present (avoid double server blocks)
enabled = edge / "deploy/nginx/sites/enabled.conf"
if enabled.exists():
    et = enabled.read_text().replace("\r\n","\n").replace("\r","\n")
    lines = [ln for ln in et.splitlines() if "avionflightreservation.conf" not in ln and ln.strip() != "# avionflightreservation.com"]
    enabled.write_text("\n".join(lines).rstrip() + "\n")
PY

docker exec aviosupportdesk-nginx-1 nginx -t </dev/null
docker exec aviosupportdesk-nginx-1 nginx -s reload </dev/null

echo "==> verify"
echo | openssl s_client -connect 127.0.0.1:443 -servername "$DOMAIN" 2>/dev/null | openssl x509 -noout -subject -ext subjectAltName
curl -fsS "https://${DOMAIN}/api/v1/health" || curl -fsS -H "Host: ${DOMAIN}" http://avion-backend:4100/api/v1/health || true
curl -Ik "https://${DOMAIN}/" | sed -n '1,25p'

echo "==> DONE"
echo "Open https://${DOMAIN}"
echo "Admin: https://${DOMAIN}/admin"
if grep -q '^SEED_ADMIN_EMAIL=' deploy/.env.production; then
  echo "Login: $(grep ^SEED_ADMIN_EMAIL= deploy/.env.production | cut -d= -f2-) / (see SEED_ADMIN_PASSWORD in $APP/deploy/.env.production)"
fi
