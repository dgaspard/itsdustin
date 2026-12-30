#!/usr/bin/env bash
# Issues fresh table-scoped storage tokens and captcha secrets for one environment.
# Usage: infra/secrets.sh production|staging
set -euo pipefail
ENV_NAME="${1:?usage: infra/secrets.sh production|staging}"
GROUP="${AZURE_RESOURCE_GROUP:-rg-itsdustin}"
APP="${AZURE_STATIC_WEB_APP:-itsdustin}"

STORAGE=$(az storage account list -g "$GROUP" --query '[0].name' -o tsv)
TABLE="comments${ENV_NAME}"
EXPIRY=$(date -u -v+1y +%Y-%m-%dT%H:%MZ 2>/dev/null || date -u -d '+1 year' +%Y-%m-%dT%H:%MZ)
export AZURE_STORAGE_KEY=$(az storage account keys list -g "$GROUP" -n "$STORAGE" --query '[0].value' -o tsv)
SAS=$(az storage table generate-sas --account-name "$STORAGE" -n "$TABLE" --permissions raud --expiry "$EXPIRY" --https-only -o tsv)
unset AZURE_STORAGE_KEY
SECRET=$(openssl rand -hex 32)

ENV_ARGS=()
[ "$ENV_NAME" = production ] || ENV_ARGS=(--environment-name "$ENV_NAME")

az staticwebapp appsettings set -g "$GROUP" -n "$APP" ${ENV_ARGS[@]+"${ENV_ARGS[@]}"} -o none --setting-names \
  "COMMENTS_TABLE_URL=https://${STORAGE}.table.core.windows.net/${TABLE}?${SAS}" \
  "CAPTCHA_SECRET=${SECRET}" \
  "SITE_ENVIRONMENT=${ENV_NAME}"
echo "Updated ${ENV_NAME} settings. Storage token expires ${EXPIRY}."
