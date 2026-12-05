# (Telif)-Tanıtım-Olsun-Sitesi — VDS deploy with aaPanel

Target: a fresh Ubuntu 22.04/24.04 (or Debian 12) VDS, aaPanel for
nginx + TLS, PM2 for the Node process, PostgreSQL on localhost.

```
Internet → nginx (aaPanel, TLS/HSTS) → next start :3000 (PM2) → PostgreSQL (localhost)
                       │
                       └── /uploads/  → served straight from $UPLOADS_DIR on disk
```

Replace everywhere: `<DOMAIN>` (e.g. `telif-tanitim-olsun-sitesi.example`), `<DB_PASS>`,
`<PANEL_IP>` (your home/office IP). The app dir is
`/www/wwwroot/telif-tanitim`, uploads live **outside** it at
`/www/wwwroot/telif-tanitim-uploads`.

---

## 0. Before you touch the server — push the code

From your **local** machine (there are unpushed commits):

```bash
git push origin main
```

The server clones from GitHub; it can only get what's pushed.

---

## 1. Base server hardening (as root)

```bash
apt update && apt -y upgrade
apt -y install ufw fail2ban unattended-upgrades ffmpeg git curl
dpkg-reconfigure -f noninteractive unattended-upgrades
timedatectl set-timezone Europe/Istanbul
```

**Swap** (the build is memory-hungry; skip only if the VDS has ≥ 4 GB RAM):

```bash
fallocate -l 3G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
echo '/swapfile none swap sw 0 0' >> /etc/fstab
```

**Firewall** — open only SSH, HTTP, HTTPS, and the aaPanel port *from your IP*:

```bash
ufw default deny incoming
ufw default allow outgoing
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
# aaPanel panel port (you set it in step 2) — lock to your IP:
ufw allow from <PANEL_IP> to any port 39000 proto tcp
ufw enable
```

**SSH** — key-only, no root password login. Confirm your key works in a
*second* session before you disconnect the first.

```bash
sed -i 's/^#\?PasswordAuthentication.*/PasswordAuthentication no/' /etc/ssh/sshd_config
sed -i 's/^#\?PermitRootLogin.*/PermitRootLogin prohibit-password/' /etc/ssh/sshd_config
sed -i 's/^#\?KbdInteractiveAuthentication.*/KbdInteractiveAuthentication no/' /etc/ssh/sshd_config
systemctl restart ssh
```

**fail2ban** for SSH:

```bash
cat >/etc/fail2ban/jail.local <<'EOF'
[sshd]
enabled = true
maxretry = 4
bantime = 1h
findtime = 10m
EOF
systemctl enable --now fail2ban
```

---

## 2. Install aaPanel

```bash
URL=https://www.aapanel.com/script/install_6.0_en.sh
curl -sSO "$URL" && bash install_6.0_en.sh aapanel
```

At the end it prints the panel URL, user and password. **Immediately:**

1. Log in → **Settings**:
   - change the **panel port** (e.g. `39000`) and update the UFW rule above;
   - change **username** and **password**;
   - turn on **BasicAuth** or **2FA**;
   - **Panel SSL** on;
   - set **"Bind domain"** or keep the IP allowlist tight.
2. **App Store** → install: **Nginx 1.26+**, **PM2 Manager**,
   **PostgreSQL Manager** (choose PostgreSQL 16).
3. Uninstall Apache/OpenLiteSpeed if the installer added one — we only use
   nginx.

---

## 3. PostgreSQL

aaPanel → **PostgreSQL Manager** → **Add database**:

- Database name: `telif-tanitim`
- Username: `telif-tanitim`
- Password: `<DB_PASS>` (long, random)
- Access permission: **Local** (127.0.0.1 only)

Verify it is not public:

```bash
ss -tlnp | grep 5432        # must show 127.0.0.1:5432, never 0.0.0.0
```

Connection string for `.env`:
`postgresql://telif-tanitim:<DB_PASS>@127.0.0.1:5432/telif-tanitim?schema=public`

---

## 4. Node.js + the code

aaPanel → **PM2 Manager** → **Node version** → install **20.x** (LTS) and
set it as default. Then:

```bash
node -v          # expect v20.x (or v22.x)

mkdir -p /www/wwwroot/telif-tanitim
chown -R www:www /www/wwwroot/telif-tanitim

# Private repo: create a read-only deploy key
sudo -u www ssh-keygen -t ed25519 -N '' -f /www/wwwroot/.ssh_telif-tanitim -C telif-tanitim-deploy
cat /www/wwwroot/.ssh_telif-tanitim.pub
#  → GitHub repo → Settings → Deploy keys → Add (read-only)

sudo -u www bash -lc '
  export GIT_SSH_COMMAND="ssh -i /www/wwwroot/.ssh_telif-tanitim -o IdentitiesOnly=yes"
  git clone git@github.com:Enes22-dev/telif-tanitim.git /www/wwwroot/telif-tanitim
'
cd /www/wwwroot/telif-tanitim
sudo -u www npm ci
```

> `npm ci` on the server installs the **Linux** `sharp` binary. Never copy
> `node_modules` from your Windows machine.

---

## 5. Environment file

```bash
mkdir -p /www/wwwroot/telif-tanitim-uploads
chown -R www:www /www/wwwroot/telif-tanitim-uploads

# generate three independent secrets
openssl rand -base64 48   # AUTH_SECRET
openssl rand -base64 48   # PREVIEW_TOKEN_SECRET

sudo -u www tee /www/wwwroot/telif-tanitim/.env >/dev/null <<EOF
DATABASE_URL="postgresql://telif-tanitim:<DB_PASS>@127.0.0.1:5432/telif-tanitim?schema=public"
AUTH_SECRET="<paste 48-char value>"
AUTH_URL="https://<DOMAIN>"
PREVIEW_TOKEN_SECRET="<paste other 48-char value>"
NEXT_PUBLIC_SITE_URL="https://<DOMAIN>"
DB_POOL_MAX="10"
UPLOADS_DIR="/www/wwwroot/telif-tanitim-uploads"
NODE_ENV="production"

# one-time only — used by db:seed, removed in step 6
SEED_ADMIN_EMAIL="owner@<DOMAIN>"
SEED_ADMIN_PASSWORD="<a strong unique password>"
SEED_ADMIN_NAME="(Telif)-Tanıtım-Olsun-Sitesi Admin"
EOF
chmod 600 /www/wwwroot/telif-tanitim/.env
```

---

## 6. Build, migrate, seed

```bash
cd /www/wwwroot/telif-tanitim
sudo -u www npm run build                 # needs the swap from step 1
sudo -u www npx prisma migrate deploy
sudo -u www npm run db:seed                # restores content + media + admin
```

`db:seed` copies the bundled brand media into `/www/wwwroot/telif-tanitim-uploads`.

Then **remove the seed admin vars** so they can't be reused:

```bash
sudo -u www sed -i '/^SEED_ADMIN_/d' /www/wwwroot/telif-tanitim/.env
```

---

## 7. Run it with PM2

aaPanel → **PM2 Manager** → **Add project**:

- Project name: `telif-tanitim`
- Run directory: `/www/wwwroot/telif-tanitim`
- Startup file / script: `npm run start` (or `node_modules/next/dist/bin/next start -p 3000`)
- Port: `3000`
- Run user: `www`

Save → Start. Enable **auto-start on boot** and **log rotation** in the PM2
Manager. Check:

```bash
sudo -u www pm2 list
curl -sI http://127.0.0.1:3000 | head -1     # HTTP/1.1 200 or 307
```

---

## 8. aaPanel site + nginx reverse proxy + SSL

1. **Website → Add site**
   - Domain: `<DOMAIN>` and `www.<DOMAIN>`
   - Do **not** create an FTP account or a database
   - PHP version: **Pure static / not selected**
   - This creates `/www/wwwroot/<DOMAIN>` (unused — the app lives elsewhere).

2. **DNS** — point `A` records for `<DOMAIN>` and `www.<DOMAIN>` at the VDS
   public IP. Wait until `dig +short <DOMAIN>` returns it.

3. **Site → SSL → Let's Encrypt** — select both names, apply. Turn on
   **Force HTTPS** and **HSTS**.

4. **Site → Config file** — replace the whole `location / { … }` block (keep
   the aaPanel `#SSL-START…#SSL-END`, `listen`, `server_name`, log lines
   untouched) with:

```nginx
    client_max_body_size 220m;

    gzip on;
    gzip_vary on;
    gzip_proxied any;
    gzip_comp_level 5;
    gzip_min_length 512;
    gzip_types text/plain text/css application/javascript application/json
               image/svg+xml application/manifest+json;

    # Uploaded media — straight from disk, never reaches Node.
    location /uploads/ {
        alias /www/wwwroot/telif-tanitim-uploads/;
        access_log off;
        expires 1y;
        add_header Cache-Control "public, max-age=31536000, immutable";
        add_header X-Content-Type-Options "nosniff";
        add_header X-Frame-Options "DENY";
        add_header Content-Security-Policy "default-src 'none'; sandbox";
        try_files $uri =404;
    }

    location /_next/static/ {
        proxy_pass http://127.0.0.1:3000;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 300s;
        proxy_send_timeout 300s;
    }
```

**Do not** add a `Content-Security-Policy` for HTML here — the app sets it
per request with a nonce (`src/proxy.ts`). nginx just forwards the app's
headers. `X-Real-IP $remote_addr` is required — the login rate-limiter
trusts it.

Save → aaPanel reloads nginx. If it refuses, `nginx -t` shows why.

---

## 9. Verify

```bash
D=https://<DOMAIN>
curl -sI $D/ | grep -iE 'content-security-policy|strict-transport|x-frame|x-content-type|referrer-policy'
curl -s  $D/ | grep -c 'nonce='                       # > 0  → CSP nonce is live
curl -sI $D/admin/anasayfa | grep -i location          # → /admin/login?...
curl -s -o /dev/null -w '%{http_code}\n' $D/bilinmeyen # → 404
curl -sI $D/uploads/$(ls /www/wwwroot/telif-tanitim-uploads | head -1) | head -1  # → 200
```

In a browser:

- `https://<DOMAIN>/` loads, language switch (TR/ENG/AR) works, Arabic is RTL.
- `https://<DOMAIN>/admin/login` → log in with the seed admin → **change the
  password immediately** (or create your own admin and disable the seed one).
- Upload an image in `/admin/medya`, set it somewhere, confirm it renders.
- Upload a short video → transcodes (ffmpeg) and plays.

---

## 10. Backups + releases

**Backups** (aaPanel → Cron, daily):

```bash
BACKUP_ROOT=/www/backup/telif-tanitim UPLOADS_DIR=/www/wwwroot/telif-tanitim-uploads \
DATABASE_URL="postgresql://telif-tanitim:<DB_PASS>@127.0.0.1:5432/telif-tanitim" \
bash /www/wwwroot/telif-tanitim/deploy/backup.sh
```

Copy `/www/backup/telif-tanitim` off-box (aaPanel has S3 / FTP / Google Drive
targets). Test a restore monthly.

**Releasing an update:**

```bash
cd /www/wwwroot/telif-tanitim
sudo -u www bash -lc '
  export GIT_SSH_COMMAND="ssh -i /www/wwwroot/.ssh_telif-tanitim -o IdentitiesOnly=yes"
  git pull
  npm ci
  npm run build
  npx prisma migrate deploy
'
sudo -u www pm2 reload telif-tanitim
```

`db:seed` is **not** re-run on updates — it would only restore defaults, and
the client's edits already live in the DB.
