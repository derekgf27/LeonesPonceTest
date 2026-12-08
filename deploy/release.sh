#!/usr/bin/env bash
# Installs a release on the VPS without taking the site down. Run as root:
#   bash release.sh /root/leones-YYYYMMDD-HHMMSS.tar.gz
# Builds the new version next to the live one, switches over, restarts, and checks the site answers.
# If it doesn't, it switches back to the previous version automatically. Keeps the last 3 releases.
set -euo pipefail
TARBALL="${1:?Usage: release.sh path/to/leones-*.tar.gz}"
APP=/srv/leones
DIR="$APP/releases/$(date +%Y%m%d-%H%M%S)"
ENV_FILE="$APP/shared/.env.production"

if [ "$(id -u)" -ne 0 ]; then echo "Run as root."; exit 1; fi
[ -f "$ENV_FILE" ] || { echo "Missing $ENV_FILE (copy .env.production.server there first)."; exit 1; }
# The settings hold the Sanity write token and the Panel master key: readable by the app user only.
chown leones:leones "$ENV_FILE"
chmod 600 "$ENV_FILE"
[ -f "$TARBALL" ] || { echo "No such file: $TARBALL"; exit 1; }

echo "== Unpacking into $DIR"
mkdir -p "$DIR"
tar -xzf "$TARBALL" -C "$DIR"
ln -sfn "$ENV_FILE" "$DIR/.env.production"
chown -R leones:leones "$DIR"

as_app() { (cd "$DIR" && sudo -u leones -H env NODE_ENV= "$@"); }

echo "== Installing packages"
as_app npm ci --no-audit --no-fund
echo "== Building (a few minutes; the live site keeps running)"
as_app env NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 npm run build

PREV="$(readlink -f "$APP/current" 2>/dev/null || true)"
echo "== Switching to the new version"
ln -sfn "$DIR" "$APP/current"
systemctl restart leones

echo "== Checking the site answers"
ok=""
for _ in $(seq 1 60); do
  if curl -fsS -o /dev/null --max-time 10 http://127.0.0.1:3000/; then ok=1; break; fi
  sleep 2
done

if [ -z "$ok" ]; then
  echo "!! The new version did not answer. Recent log:"
  journalctl -u leones -n 40 --no-pager || true
  if [ -n "$PREV" ] && [ -d "$PREV" ]; then
    echo "== Rolling back to $PREV"
    ln -sfn "$PREV" "$APP/current"
    systemctl restart leones
  fi
  exit 1
fi

# Fill the caches before visitors arrive: a fresh server has none, and the store's first load checks every
# AC Sports product page (~20 s); the home and team pages pull from BSN. Failures here don't undo the release.
echo "== Warming up the slow pages"
for path in /tienda / /equipo /calendario; do
  curl -fsS -o /dev/null --max-time 120 "http://127.0.0.1:3000$path" && echo "   $path ok" || echo "   $path (skipped)"
done

echo "== Cleaning up old releases (keeping 3)"
ls -1dt "$APP"/releases/*/ | tail -n +4 | xargs -r rm -rf
echo "Live: $DIR"
