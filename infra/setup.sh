#!/usr/bin/env bash
# One-time setup from a signed-in machine (az login, gh auth login). Safe to rerun.
# Usage: infra/setup.sh you@example.com
set -euo pipefail
cd "$(dirname "$0")/.."
ALERT_EMAIL="${1:?usage: infra/setup.sh <budget alert email>}"
GROUP="${AZURE_RESOURCE_GROUP:-rg-itsdustin}"
LOCATION="${AZURE_LOCATION:-centralus}"
# Read origin directly, because gh can pick the upstream template remote.
REPO=${GITHUB_REPOSITORY:-$(git remote get-url origin | sed -E 's#^.*github\.com[:/]##; s#\.git$##')}
SUBJECT_PREFIX=$(gh api "repos/$REPO/actions/oidc/customization/sub" -q ".sub_claim_prefix // \"repo:$REPO\"")

az provider register -n Microsoft.Web --wait
az provider register -n Microsoft.ManagedIdentity --wait
az group create -n "$GROUP" -l "$LOCATION" -o none

START=$(az rest --method get --url "https://management.azure.com$(az group show -n "$GROUP" --query id -o tsv)/providers/Microsoft.Consumption/budgets/itsdustin-monthly?api-version=2023-11-01" --query properties.timePeriod.startDate -o tsv 2>/dev/null || date -u +%Y-%m-01)
OUT=$(az deployment group create -g "$GROUP" -f infra/main.bicep \
  -p alertEmail="$ALERT_EMAIL" oidcSubjectPrefix="$SUBJECT_PREFIX" budgetStart="$START" --query properties.outputs -o json)
out() { node -e 'console.log(JSON.parse(process.argv[1])[process.argv[2]].value)' "$OUT" "$1"; }
APP=$(out siteName)
SITE_URL="https://$(out siteHost)"

# Only the master branch may use the production environment.
gh api -X PUT "repos/$REPO/environments/production" --input - >/dev/null <<'JSON'
{"deployment_branch_policy": {"protected_branches": false, "custom_branch_policies": true}}
JSON
if ! gh api "repos/$REPO/environments/production/deployment-branch-policies" -q '.branch_policies[].name' | grep -qx master; then
  gh api -X POST "repos/$REPO/environments/production/deployment-branch-policies" -f name=master -f type=branch >/dev/null
fi
gh variable set AZURE_CLIENT_ID -R "$REPO" --env production -b "$(out deployerClientId)"
gh variable set AZURE_TENANT_ID -R "$REPO" --env production -b "$(az account show --query tenantId -o tsv)"
gh variable set AZURE_SUBSCRIPTION_ID -R "$REPO" --env production -b "$(az account show --query id -o tsv)"
gh variable set AZURE_RESOURCE_GROUP -R "$REPO" -b "$GROUP"
gh variable set AZURE_STATIC_WEB_APP -R "$REPO" -b "$APP"
# Keep a custom domain on reruns.
gh variable get SITE_URL -R "$REPO" >/dev/null 2>&1 || gh variable set SITE_URL -R "$REPO" -b "$SITE_URL"

gh api -X PATCH "repos/$REPO" --input - >/dev/null <<'JSON'
{"security_and_analysis": {"secret_scanning": {"status": "enabled"}, "secret_scanning_push_protection": {"status": "enabled"}}}
JSON
gh api -X PUT "repos/$REPO/vulnerability-alerts" >/dev/null

has_settings() { [ "$(az staticwebapp appsettings list -g "$GROUP" -n "$APP" "$@" --query 'properties.SITE_ENVIRONMENT' -o tsv 2>/dev/null)" != "" ]; }
has_settings || infra/secrets.sh production

# Staging must exist before it can hold its own settings.
if ! az staticwebapp environment show -g "$GROUP" -n "$APP" --environment-name staging -o none 2>/dev/null; then
  PLACEHOLDER=$(mktemp -d)
  echo "Setting up" > "$PLACEHOLDER/index.html"
  (cd "$PLACEHOLDER" && SWA_CLI_DEPLOYMENT_TOKEN=$(az staticwebapp secrets list -g "$GROUP" -n "$APP" --query properties.apiKey -o tsv) \
    npx --yes @azure/static-web-apps-cli@2.1.0 deploy . --env staging --no-use-keychain)
  rm -rf "${PLACEHOLDER:?}"
fi
[ "$(az staticwebapp appsettings list -g "$GROUP" -n "$APP" --environment-name staging --query 'properties.SITE_ENVIRONMENT' -o tsv)" = staging ] || infra/secrets.sh staging

echo "Ready. Site address: $SITE_URL"
