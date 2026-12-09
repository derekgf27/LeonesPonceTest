#!/usr/bin/env bash
# Automatic deploy, run by GitHub Actions over SSH as the "deployer" user (forced command).
# Installed on the server as /usr/local/bin/leones-deploy (root:root, 755) and allowed for
# "deployer" in /etc/sudoers.d/leones-deploy. Same steps as a manual deploy:
# update the code from GitHub, package it with scripts/package-release.sh, then run deploy/release.sh
# (which builds next to the live site, switches over, checks it answers and rolls back if not).
set -euo pipefail

REPO=/var/www/leones
BRANCH=main

if [ "$(id -u)" -ne 0 ]; then echo "Run as root (sudo)."; exit 1; fi

# One deploy at a time.
exec 9>/run/lock/leones-deploy.lock
flock -n 9 || { echo "Another deploy is already running."; exit 1; }

as_leones() { sudo -u leones -H "$@"; }

echo "== Updating the code from GitHub ($BRANCH)"
as_leones git -C "$REPO" fetch --prune origin "$BRANCH"
as_leones git -C "$REPO" reset --hard "origin/$BRANCH"
echo "   Commit: $(as_leones git -C "$REPO" log -1 --format='%h %s (%an)')"

echo "== Packaging"
REL="$(cd "$REPO" && as_leones bash scripts/package-release.sh | tail -n 1)"
TARBALL="$REPO/$REL"
[ -f "$TARBALL" ] || { echo "Package not found: $TARBALL"; exit 1; }

echo "== Releasing"
bash "$REPO/deploy/release.sh" "$TARBALL"

rm -f "$TARBALL"
echo "== Deploy finished"