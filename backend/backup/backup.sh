#!/bin/sh
set -eu

BACKUP_DIR="/backups"
TIMESTAMP=$(date +"%Y-%m-%d_%H-%M-%S")
FILENAME="${BACKUP_DIR}/ambusiness_${TIMESTAMP}.sql.gz"

mkdir -p "${BACKUP_DIR}"

echo "[Backup] Création de la sauvegarde PostgreSQL : ${FILENAME}"
PGPASSWORD="${POSTGRES_PASSWORD}" pg_dump \
  -h "${POSTGRES_HOST:-db}" \
  -U "${POSTGRES_USER}" \
  -d "${POSTGRES_DB}" \
  --no-owner --no-acl | gzip > "${FILENAME}"

# Conservation stricte sur 7 jours
find "${BACKUP_DIR}" -type f -name "*.sql.gz" -mtime +7 -delete
echo "[Backup] Terminé. Sauvegardes conservées (7 derniers jours) :"
ls -lh "${BACKUP_DIR}"
