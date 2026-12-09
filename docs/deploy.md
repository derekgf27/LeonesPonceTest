# Deploying leonesponcebsn.com

How to put the site on Hostinger and switch the domain over. Two options, depending on what ownership buys:

- **A. VPS (KVM 2):** we run the server. Scripts in `deploy/` do the work.
- **B. Shared hosting (Pro or Unlimited, "Node.js app"):** Hostinger runs the server; we upload a zip.

Both build the same code with `npm run build` and run it with `npm start` on Node.js 22.

---

## 1. Before launch day (either option)

### Production settings

`.env.production.server` (in the project root, git-ignored) already has the values that don't need anyone else:
`NEXT_PUBLIC_SITE_URL`, the Sanity project and dataset, and two **new** secrets, `PUBLICAR_SECRET` and `SANITY_REVALIDATE_SECRET`.
Never commit, email or paste this file anywhere.

Still to fill in:

| Setting | Where to get it |
| --- | --- |
| `SANITY_WRITE_TOKEN` | sanity.io/manage → project → API → Tokens → Add API token, name "Produccion", permissions **Editor**. Use a new token, not the development one. |
| `PRINTIFY_API_TOKEN` | Printify → Account → Connections → Generate. Give it read access to products only, then **revoke the old token** (it was used in development). |
| `MAILCHIMP_API_KEY`, `MAILCHIMP_AUDIENCE_ID` | Optional. Without both, the newsletter form stays hidden. |
| `RESEND_API_KEY`, `INQUIRY_EMAIL_FROM`, `INQUIRY_EMAIL_TO` | Optional. Without them, requests still arrive in the Panel (Solicitudes), just without an email. `FROM` must be on a domain verified in Resend. |

Set every value **before** building. `NEXT_PUBLIC_*` values and some page settings (for example whether the newsletter shows) are fixed at build time. After changing settings, rebuild.

### Sanity

1. **CORS (needed for /studio):** sanity.io/manage → API → CORS origins → Add `https://leonesponcebsn.com` with **Allow credentials** checked.
2. **Webhook (pages update as soon as staff publish):** API → Webhooks → Create:
   - URL: `https://leonesponcebsn.com/api/revalidate`
   - Dataset: `production`. Trigger on: Create, Update, Delete. Filter: `!(_id in path("panel.**"))` (skips the Panel's private accounts, log and requests, which don't appear on public pages).
   - Projection: `{_type, slug}`. HTTP method: POST.
   - Secret: the `SANITY_REVALIDATE_SECRET` value from `.env.production.server`.

   Create it on launch day, once the domain points at the new site. Without the webhook, pages still update within about an hour.

### Panel administrator

The Panel has no staff accounts yet. Create the first admin from this computer:

```bash
npm run panel:admin -- --name "Tu nombre" --email tu@email.com --out C:/Users/<you>/Desktop/panel-admin.txt
```

The temporary password goes only to that file. Sign in at `/publicar`, change it under **Mi cuenta**, delete the file, then create staff accounts under **Usuarios**.
Accounts live in Sanity, so they work the same on localhost and in production.

**Master key (PUBLICAR_SECRET):** signing in with an empty email and the master key only works while no admin account exists, and only with a key of 32+ characters. If every admin is locked out, add `PUBLICAR_MASTER_RECOVERY=1` to the server's `.env.production`, restart, sign in with the master key, fix the accounts, then remove the line and restart again.

**Sign-in limits:** 5 failed attempts per IP and 5 per account every 15 minutes; after that the Panel asks to wait.

### Server hardening (one time, on a server set up before December 2026)

- Hide the nginx version: add `server_tokens off;` inside each `server { … }` block of `/etc/nginx/sites-available/leones`, then `nginx -t && systemctl reload nginx`.
- Settings file readable by the app only: `chown leones:leones /srv/leones/shared/.env.production && chmod 600 /srv/leones/shared/.env.production` (release.sh now does this on every deploy).
- SSH with keys only, plus fail2ban: first make sure you can sign in with an SSH key, then run `HARDEN_SSH=1 bash deploy/setup-server.sh` from the uploaded release folder. It leaves passwords on if it finds no key.

### Domain and email

- Get access to the DNS for leonesponcebsn.com: the registrar, or wherever the nameservers point.
- **Write down the current DNS records** (screenshot) before changing anything.
- Only the **A records for `@` and `www`** change on launch day. Leave **MX, TXT, SPF/DKIM** alone: email (for example info@leonesponcebsn.com) keeps working where it is.
- A day before launch, lower the TTL of the `@` and `www` records to 300 seconds, so the switch spreads in minutes.
- **Do not cancel the WordPress hosting** for a few weeks after launch, and not before checking where the domain's email is hosted.

---

## 2A. VPS (KVM 2)

When buying: Ubuntu 24.04 LTS, US data center, and add your **SSH key** (or set a long root password and add the key afterwards).
Everything below runs from **Git Bash** on this computer. `IP` is the server's address from hPanel.

### First setup (once)

```bash
# 1. Package the site and copy it, with the settings file, to the server
bash scripts/package-release.sh            # prints release/leones-<time>.tar.gz
scp release/leones-<time>.tar.gz root@IP:/root/
scp .env.production.server root@IP:/root/env.production

# 2. On the server: install everything (Node 22, nginx, firewall, service)
ssh root@IP
mkdir -p /root/leones-setup && tar -xzf /root/leones-<time>.tar.gz -C /root/leones-setup
bash /root/leones-setup/deploy/setup-server.sh

# 3. Put the settings in place (readable only by the app)
install -o leones -g leones -m 600 /root/env.production /srv/leones/shared/.env.production && rm /root/env.production

# 4. Build and start the site (a few minutes)
bash /root/leones-setup/deploy/release.sh /root/leones-<time>.tar.gz
exit
```

### Check it before switching the domain

The domain still points at WordPress, so test the new server directly:

```bash
curl -sI -H "Host: leonesponcebsn.com" http://IP/ | head -1     # expect HTTP/1.1 200
```

To browse it, temporarily add `IP leonesponcebsn.com` to `C:\Windows\System32\drivers\etc\hosts` (as administrator), open http://leonesponcebsn.com, and **remove the line afterwards**.

### Launch: switch the domain and turn on HTTPS

1. DNS: point the **A records for `@` and `www`** to `IP`. If there are **AAAA** records for them, delete those or point them to the VPS's IPv6 address.
2. Wait until `nslookup leonesponcebsn.com` shows the new IP (minutes with a low TTL).
3. HTTPS certificate (free, renews by itself):

   ```bash
   ssh root@IP
   certbot --nginx -d leonesponcebsn.com -d www.leonesponcebsn.com --redirect --agree-tos -m <club email>
   ```

4. Create the Sanity webhook (section 1) and run through "After launch" below.

### Later updates

```bash
bash scripts/deploy-vps.sh root@IP
```

It packs the site, uploads it, builds it next to the live version, switches over and checks that the site answers. If the new version doesn't answer, it switches back by itself. The last 3 versions are kept.

### Useful commands on the server

| What | Command |
| --- | --- |
| Live log | `journalctl -u leones -f` |
| Restart | `systemctl restart leones` |
| Go back one version | `ls -1dt /srv/leones/releases/*/` (2nd line is the previous one), then `ln -sfn <that folder> /srv/leones/current && systemctl restart leones` |
| Change a setting | edit `/srv/leones/shared/.env.production`, then run a release again (some settings are fixed at build) |
| Disk / memory | `df -h`, `free -h` |

Hostinger's VPS backups are separate ($6/month daily). Content and accounts are in Sanity, and the code is in the release package, so a broken server can be rebuilt from scratch with the steps above.

---

## 2B. Shared hosting (Node.js app)

hPanel names may differ slightly. Confirm each step on screen.

1. Package the site: `bash scripts/package-release.sh --zip` → `release/leones-<time>.zip`.
2. hPanel → **Websites → Add website → Node.js app** → upload the zip.
3. Build settings:
   - Framework: **Next.js**. Node.js version: **22**.
   - Install: `npm ci`. Build: `npm run build`. Start: `npm start`. Root folder: the one with `package.json` (the zip's top level).
4. **Environment variables:** add every line from `.env.production.server` that has a value, one by one, before the first build.
5. Deploy and wait for the build. If it fails or times out, check the build log in hPanel, and try once more before changing anything (Hostinger warns that long builds can fail).
6. Open the temporary address hPanel gives you and check the site: home page, a news article, /tienda, /boletos, the forms, and that photos load.
7. Connect the domain in hPanel (it shows which DNS records to change; again, touch only `@` and `www`), and turn on the free SSL certificate.
8. Updates: package a new zip and redeploy it in hPanel. Settings changes also need a redeploy.

Shared-plan limits that matter (see `meeting talking points/hosting-opciones.md`): a fixed process limit (Pro 200, Unlimited 120), no server access, and resources that only grow by changing plan. Test within the 30-day refund window.

---

## 3. After launch

Check on a phone and on a computer:

- [ ] `https://leonesponcebsn.com` loads with the padlock, and `http://` and `www.` both redirect to it.
- [ ] Home, Noticias, an old article (photos show), Equipo, a player, Calendario, Boletos (TicketPlusPR loads), Tienda, Historia, Auspiciadores, Contacto, Privacidad.
- [ ] An old WordPress link redirects, e.g. `https://leonesponcebsn.com/news/` → `/noticias`.
- [ ] Send a test sponsor request and a test season-ticket request, see them in the Panel (Solicitudes), then delete them.
- [ ] Panel: sign in, publish a test news item, see it on the site within a minute (webhook), then delete it.
- [ ] `/studio` opens and signs in (needs the CORS origin).
- [ ] `https://leonesponcebsn.com/sitemap.xml` and `/robots.txt` load.
- [ ] Share a link in WhatsApp: it shows the picture and title.
- [ ] Google Search Console: add the domain and submit `sitemap.xml`.
- [ ] Email still works: send to and from info@leonesponcebsn.com.
- [ ] After a few weeks with no problems, the WordPress hosting can be cancelled (check where email is hosted first).
