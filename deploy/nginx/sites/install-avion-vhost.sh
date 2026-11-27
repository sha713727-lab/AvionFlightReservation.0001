#!/bin/bash
set -euo pipefail
cd /var/www/aviosupportdesk

# drop broken file if present
rm -f deploy/nginx/sites/avionflightreservation.conf

# expect file already uploaded to this path; if missing, fail clearly
test -f /tmp/avionflightreservation.conf

cp /tmp/avionflightreservation.conf deploy/nginx/sites/avionflightreservation.conf

python3 - <<'PY'
from pathlib import Path
p = Path('deploy/nginx/sites/enabled.conf')
t = p.read_text()
inc = 'include /etc/nginx/conf.d/sites/avionflightreservation.conf;'
if inc not in t:
    p.write_text(t.rstrip() + '\n\n# avionflightreservation.com\n' + inc + '\n')
    print('include added')
else:
    print('include already present')
PY

docker compose -f docker-compose.prod.yml --env-file deploy/.env.production exec -T nginx nginx -t
docker compose -f docker-compose.prod.yml --env-file deploy/.env.production exec -T nginx nginx -s reload

echo | openssl s_client -connect 127.0.0.1:443 -servername avionflightreservation.com 2>/dev/null | openssl x509 -noout -subject -ext subjectAltName
curl -Ik https://avionflightreservation.com/ | sed -n '1,20p'
