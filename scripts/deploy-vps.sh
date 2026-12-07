#!/usr/bin/env bash
# Packs the site, uploads it to the VPS and installs it (deploy/release.sh), from Git Bash on this computer.
#   bash scripts/deploy-vps.sh root@SERVER_IP
# Needs SSH access to the server (an SSH key is best). The first time, follow docs/deploy.md instead.
set -euo pipefail
cd "$(dirname "$0")/.."
HOST="${1:?Usage: bash scripts/deploy-vps.sh root@SERVER_IP}"

PKG="$(bash scripts/package-release.sh | tail -n 1)"
NAME="$(basename "$PKG")"
echo "== Uploading $NAME"
scp "$PKG" "deploy/release.sh" "$HOST:/root/"
echo "== Installing on the server"
ssh "$HOST" "bash /root/release.sh /root/$NAME && rm -f /root/$NAME"
