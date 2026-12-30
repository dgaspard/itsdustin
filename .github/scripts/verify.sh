#!/usr/bin/env bash
# Runs the Cucumber suite against a deployed environment.
# Usage: verify.sh <url> <staging|production> <commit>
set -euo pipefail
export BASE_URL="${1%/}" DEPLOY_ENV="$2" EXPECTED_COMMIT="$3"

# Wait for the new build and its API to come up.
for attempt in $(seq 1 30); do
  live=$(curl -fsS "$BASE_URL/version.json?t=$(date +%s)" 2>/dev/null | jq -r .commit || true)
  if [ "$live" = "$EXPECTED_COMMIT" ] && curl -fsS -o /dev/null "$BASE_URL/api/health" 2>/dev/null; then break; fi
  echo "Waiting for $BASE_URL ($attempt/30)"
  sleep 10
done
pnpm exec cucumber-js
