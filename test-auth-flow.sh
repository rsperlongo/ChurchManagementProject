#!/usr/bin/env bash
set -euo pipefail

API_URL="${API_URL:-http://localhost:8080/api/v1}"
: "${TEST_USERNAME:?Set TEST_USERNAME to an existing eligible account}"
: "${TEST_PASSWORD:?Set TEST_PASSWORD through a secure environment variable}"

echo "Checking public statistics endpoint..."
curl --fail --silent --show-error "$API_URL/core/persons/statistics" >/dev/null

echo "Checking that protected routes reject unauthenticated requests..."
status_code="$(curl --silent --output /dev/null --write-out '%{http_code}' \
  "$API_URL/core/persons?limit=1")"
if [[ "$status_code" != "401" ]]; then
  echo "Expected HTTP 401 from protected route; received $status_code" >&2
  exit 1
fi

echo "Authenticating with supplied test account..."
login_payload="$(jq -n --arg username "$TEST_USERNAME" \
  --arg password "$TEST_PASSWORD" \
  '{username: $username, password: $password}')"
login_response="$(curl --fail --silent --show-error \
  -X POST "$API_URL/auth/login" \
  -H "Content-Type: application/json" \
  --data-binary @- <<<"$login_payload")"
access_token="$(jq --exit-status --raw-output '.accessToken' <<<"$login_response")"

echo "Checking the authenticated profile endpoint..."
curl --fail --silent --show-error \
  "$API_URL/auth/profile" \
  -H "Authorization: Bearer $access_token" >/dev/null

echo "Authentication flow checks passed."
