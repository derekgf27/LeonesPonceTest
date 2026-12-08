#!/usr/bin/env bash
# One-time setup of a fresh Ubuntu 24.04 VPS for the site. Run as root from an unpacked release:
#   bash deploy/setup-server.sh
# Safe to run again. It does NOT touch DNS or HTTPS (see docs/deploy.md, steps 4 and 6).
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
APP=/srv/leones

if [ "$(id -u)" -ne 0 ]; then echo "Run as root (sudo bash deploy/setup-server.sh)."; exit 1; fi

echo "== System updates and packages"
apt-get update
DEBIAN_FRONTEND=noninteractive apt-get -y upgrade
DEBIAN_FRONTEND=noninteractive apt-get -y install nginx certbot python3-certbot-nginx ufw unattended-upgrades curl ca-certificates
# Security updates install automatically.
dpkg-reconfigure -f noninteractive unattended-upgrades

echo "== Node.js 22 LTS"
if ! command -v node >/dev/null || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 22 ]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  DEBIAN_FRONTEND=noninteractive apt-get -y install nodejs
fi
node -v

echo "== Swap (helps builds on small servers)"
if ! swapon --show | grep -q /swapfile; then
  fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
  grep -q '^/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

echo "== App user and folders"
id leones >/dev/null 2>&1 || useradd --system --home-dir "$APP" --shell /usr/sbin/nologin leones
mkdir -p "$APP/releases" "$APP/shared"
chown -R leones:leones "$APP"
chmod 750 "$APP/shared"
# If the settings file is already there, keep it readable by the app user only (release.sh does this too).
[ -f "$APP/shared/.env.production" ] && chown leones:leones "$APP/shared/.env.production" && chmod 600 "$APP/shared/.env.production"

echo "== Service and web server"
install -m 644 "$HERE/leones.service" /etc/systemd/system/leones.service
systemctl daemon-reload
systemctl enable leones
install -m 644 "$HERE/nginx-leones.conf" /etc/nginx/sites-available/leones
ln -sfn /etc/nginx/sites-available/leones /etc/nginx/sites-enabled/leones
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx

echo "== Firewall: only SSH and web"
ufw allow OpenSSH
ufw allow 'Nginx Full'
ufw --force enable

# Optional: SSH with keys only (no passwords), plus fail2ban against repeated login attempts.
# Run as HARDEN_SSH=1 bash deploy/setup-server.sh, only after confirming you can sign in with an SSH key.
# It refuses to switch off passwords if no key is installed, so it can't lock you out that way.
if [ "${HARDEN_SSH:-0}" = "1" ]; then
  if grep -qs '^\(ssh-\|ecdsa-\|sk-\)' /root/.ssh/authorized_keys /home/*/.ssh/authorized_keys; then
    echo "== SSH: keys only, fail2ban"
    printf 'PasswordAuthentication no\nKbdInteractiveAuthentication no\nPermitRootLogin prohibit-password\n' > /etc/ssh/sshd_config.d/90-leones.conf
    sshd -t && (systemctl reload ssh 2>/dev/null || systemctl reload sshd)
    DEBIAN_FRONTEND=noninteractive apt-get -y install fail2ban
    systemctl enable --now fail2ban
  else
    echo "!! No SSH key found in authorized_keys: password logins stay ON (otherwise you'd be locked out)."
  fi
fi

echo
echo "Done. Next: copy the settings file to $APP/shared/.env.production, then run deploy/release.sh."
