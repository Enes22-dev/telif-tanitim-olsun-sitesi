# Deployment (VDS)

```
Internet → nginx (TLS, HTTP→HTTPS, HSTS) → next start :3000 → PostgreSQL (localhost only)
```

## First deploy

1. **Postgres** — install, create a non-superuser role + database, bind to
   `localhost` only (`listen_addresses = 'localhost'`), firewall everything but
   22/80/443.
2. **App** — clone to `/srv/telif-tanitim`, `npm ci`, then:
   ```bash
   npm run build
   npx prisma migrate deploy
   npm run db:seed          # once: restores the shipped content + media
                            # library + legal texts, and creates the first
                            # SUPER_ADMIN from env
   ```
   `db:seed` replays `prisma/seed-data/snapshot.json` and copies the bundled
   media in `prisma/seed-data/uploads/` into `$UPLOADS_DIR`. It is idempotent
   (all upserts) and never deletes rows an editor added later — so after go-live
   the client's edits win. Files already present in `$UPLOADS_DIR` are left
   untouched.
3. **Secrets** — put the real env in `/etc/telif-tanitim/env` (root-owned,
   `chmod 600`): `DATABASE_URL`, `AUTH_SECRET`, `AUTH_URL`,
   `PREVIEW_TOKEN_SECRET`, `NEXT_PUBLIC_SITE_URL`,
   `UPLOADS_DIR=/srv/telif-tanitim/uploads`, and `SEED_ADMIN_*` for the
   one-time seed (remove after). Also `apt install ffmpeg` (or rely on the
   bundled `ffmpeg-static`) for video transcoding. Never commit these.
4. **Service** — `telif-tanitim.service.sample` → `/etc/systemd/system/`,
   `systemctl enable --now telif-tanitim`.
5. **nginx** — `nginx.conf.sample` → `sites-available`, symlink, then
   `certbot --nginx` for the certificate and the port-80 redirect.
6. **Backups** — schedule `backup.sh` (daily); copy `/var/backups/telif-tanitim`
   to off-box storage; run a restore test each month.

## Releases

```bash
git pull
npm ci
npm run build
npx prisma migrate deploy
sudo systemctl restart telif-tanitim
```

## Updating the shipped defaults

The defaults live in `prisma/seed-data/` (JSON snapshot + a copy of the media
files). To capture the current content of a running instance as the new
defaults:

```bash
npx tsx scripts/dump-seed.mts   # rewrites prisma/seed-data/**
npx tsx scripts/seed-i18n.mts   # re-applies the EN/AR translations
# then commit prisma/seed-data/
```

Operational tables (admin users, audit log, login attempts) are never captured.
`dump-seed.mts` also captures the `i18n` (English + Arabic) column on every row;
`seed-i18n.mts` holds the translation source and overwrites it — run it after a
dump whenever the Turkish content changed.

## Notes

- `uploads/` (or `$UPLOADS_DIR`) holds user-uploaded media — outside `public/`
  on purpose. It must persist across releases (on disk, not in git). nginx
  serves `/uploads/` straight from it; it must never execute. Without nginx,
  the `app/uploads/[...key]` route serves it (with Range support). The seed
  copy under `prisma/seed-data/uploads/` is only the first-deploy payload —
  the live store is `$UPLOADS_DIR`.
- Security headers: the **CSP is per-request (nonce) from `src/proxy.ts`** — do
  not add a `Content-Security-Policy` in nginx (a second header breaks the
  nonce). `next.config.ts` carries the static headers; nginx adds HSTS. Keep
  `frame-src` in `proxy.ts` in sync with any third-party embed (Google Maps).
  nginx **must** send `X-Real-IP $remote_addr` (the sample does) — the login
  rate-limiter trusts it. `AUTH_URL` and a ≥32-char `AUTH_SECRET` are required
  in production (the app refuses to boot otherwise). Full review: `docs/security-audit.md`.
- The database must not be reachable from the public internet.
