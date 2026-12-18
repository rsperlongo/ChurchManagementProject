#!/usr/bin/env bash
set -Eeuo pipefail

BACKUP_DIR="${BACKUP_DIR:-./backups}"
UPLOAD_DIR="${UPLOAD_DIR:-./uploads}"
RETENTION_DAYS="${BACKUP_RETENTION_DAYS:-30}"
DATE="$(date +%Y%m%d_%H%M%S)"

: "${BACKUP_ENCRYPTION_RECIPIENT:?Set the age public recipient key before backing up}"
command -v age >/dev/null || {
  echo "age is required to encrypt backups" >&2
  exit 1
}
command -v docker >/dev/null || {
  echo "Docker is required to run the PostgreSQL backup" >&2
  exit 1
}
[[ "$RETENTION_DAYS" =~ ^[0-9]+$ ]] || {
  echo "BACKUP_RETENTION_DAYS must be a non-negative integer" >&2
  exit 1
}

mkdir -p "$BACKUP_DIR"
temporary_files=()
cleanup() {
  for file in "${temporary_files[@]}"; do
    rm -f -- "$file"
  done
}
trap cleanup EXIT

docker compose exec -T postgres sh -ec \
  'pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB"' >/dev/null

postgres_tmp="$(mktemp "$BACKUP_DIR/.postgres_${DATE}.XXXXXX")"
temporary_files+=("$postgres_tmp")
docker compose exec -T postgres sh -ec \
  'PGPASSWORD="$POSTGRES_PASSWORD" pg_dump --username="$POSTGRES_USER" --dbname="$POSTGRES_DB" --format=custom --no-owner --no-acl' \
  | age --encrypt --recipient "$BACKUP_ENCRYPTION_RECIPIENT" > "$postgres_tmp"
[[ -s "$postgres_tmp" ]] || {
  echo "PostgreSQL backup is empty" >&2
  exit 1
}
mv -- "$postgres_tmp" "$BACKUP_DIR/postgres_${DATE}.dump.age"
printf 'Encrypted PostgreSQL backup created: %s\n' \
  "$BACKUP_DIR/postgres_${DATE}.dump.age"

if [[ -d "$UPLOAD_DIR" ]] && [[ -n "$(ls -A "$UPLOAD_DIR")" ]]; then
  uploads_tmp="$(mktemp "$BACKUP_DIR/.uploads_${DATE}.XXXXXX")"
  temporary_files+=("$uploads_tmp")
  tar -C "$(dirname "$UPLOAD_DIR")" -czf - "$(basename "$UPLOAD_DIR")" \
    | age --encrypt --recipient "$BACKUP_ENCRYPTION_RECIPIENT" > "$uploads_tmp"
  [[ -s "$uploads_tmp" ]] || {
    echo "Uploads backup is empty" >&2
    exit 1
  }
  mv -- "$uploads_tmp" "$BACKUP_DIR/uploads_${DATE}.tar.gz.age"
  printf 'Encrypted uploads backup created: %s\n' \
    "$BACKUP_DIR/uploads_${DATE}.tar.gz.age"
fi

find "$BACKUP_DIR" -type f -name '*.age' \
  -mtime "+$RETENTION_DAYS" -delete
