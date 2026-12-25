#!/usr/bin/env bash
# Runs the API with the server keys from the root .env. The file is read, never executed.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
KEYS="APP_ENV API_PORT DATABASE_URL CORS_ORIGINS COOKIE_DOMAIN PORTAL_URL TRUST_PROXY SMTP_HOST SMTP_PORT SMTP_USER SMTP_PASSWORD MAIL_FROM AI_URL INTERNAL_API_KEY"

if [ -f "$ROOT/.env" ]; then
  while IFS= read -r line || [ -n "$line" ]; do
    # Split at the first "=" only: a key or password may end in one.
    key="${line%%=*}" value="${line#*=}"
    case " $KEYS " in *" $key "*) [ -n "$value" ] && export "$key=$value" ;; esac
  done < "$ROOT/.env"
fi
export APP_ENV="${APP_ENV:-development}"

cd "$ROOT/apps/api" && exec go run ./cmd/api "$@"
