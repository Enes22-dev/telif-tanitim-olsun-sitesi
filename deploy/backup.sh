#!/usr/bin/env bash
# Nightly backup: database dump + uploaded media, kept OUTSIDE the web root.
# Add to cron/systemd-timer as the `telif-tanitim` user, e.g. daily at 04:00.
#   0 4 * * * /srv/telif-tanitim/deploy/backup.sh >> /var/log/telif-tanitim-backup.log 2>&1
set -euo pipefail

BACKUP_ROOT="${BACKUP_ROOT:-/var/backups/telif-tanitim}"
UPLOADS_DIR="${UPLOADS_DIR:-/srv/telif-tanitim/uploads}"
KEEP_DAYS="${KEEP_DAYS:-14}"
# DATABASE_URL is read from the same env file the service uses.
: "${DATABASE_URL:?set DATABASE_URL (e.g. source /etc/telif-tanitim/env)}"

STAMP="$(date +%Y%m%d-%H%M%S)"
DEST="${BACKUP_ROOT}/${STAMP}"
mkdir -p "${DEST}"

echo "[$(date -Is)] dumping database"
pg_dump --no-owner --format=custom --file="${DEST}/db.dump" "${DATABASE_URL}"

echo "[$(date -Is)] archiving uploads"
tar -czf "${DEST}/uploads.tar.gz" -C "$(dirname "${UPLOADS_DIR}")" "$(basename "${UPLOADS_DIR}")"

echo "[$(date -Is)] pruning backups older than ${KEEP_DAYS} days"
find "${BACKUP_ROOT}" -maxdepth 1 -type d -mtime "+${KEEP_DAYS}" -exec rm -rf {} +

# Restore test hint (run manually on a scratch database):
#   pg_restore --clean --if-exists --no-owner -d "$SCRATCH_URL" db.dump
echo "[$(date -Is)] done -> ${DEST}"
