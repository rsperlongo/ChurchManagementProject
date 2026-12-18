#!/usr/bin/env bash
set -euo pipefail

: "${DATABASE_URL:?DATABASE_URL must point to a disposable PostgreSQL database}"

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd -- "$SCRIPT_DIR/.." && pwd)"
cd "$REPO_ROOT"

psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f docker/postgres/init.sql

# Migration 002 contains development/demo data and is intentionally excluded.
for migration in \
  migrations/001_initial_schema.sql \
  migrations/003_create_users_table.sql \
  migrations/004_create_finance_budgets.sql \
  migrations/005_missions_and_societies.sql \
  migrations/006_create_user_invitations.sql
do
  if [[ ! -f "$migration" ]]; then
    printf 'Missing migration file: %s\n' "$migration" >&2
    exit 1
  fi

  printf 'Applying %s\n' "$migration"
  psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f "$migration"
done
