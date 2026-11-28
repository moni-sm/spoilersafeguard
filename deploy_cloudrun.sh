#!/usr/bin/env bash
# Deploy SpoilerSafeGuard to Google Cloud Run (Cloud Shell / Linux / macOS)
# Usage: ./deploy_cloudrun.sh

set -euo pipefail

PROJECT_ID="${GOOGLE_CLOUD_PROJECT:-geminisprints26blr-3869}"
REGION="${CLOUD_RUN_REGION:-us-central1}"
SERVICE_NAME="${CLOUD_RUN_SERVICE:-spoilersafe-copilot}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

if [[ -z "${GEMINI_API_KEY:-}" && -f "${SCRIPT_DIR}/.env" ]]; then
  GEMINI_API_KEY="$(grep -E '^GEMINI_API_KEY=' "${SCRIPT_DIR}/.env" | head -n1 | cut -d'=' -f2- | sed -e 's/^[[:space:]"'\'']*//' -e 's/[[:space:]"'\'']*$//' || true)"
fi

if [[ -z "${GEMINI_API_KEY:-}" && -z "${GEMINI_SECRET_NAME:-}" ]]; then
  echo "ERROR: Set GEMINI_API_KEY (in environment or .env) or GEMINI_SECRET_NAME (for Secret Manager)." >&2
  exit 1
fi

echo "Deploying ${SERVICE_NAME} to Cloud Run (${PROJECT_ID} / ${REGION})..."
gcloud config set project "${PROJECT_ID}"

echo "Enabling Cloud Run, Cloud Build, Artifact Registry, and Firestore APIs..."
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com firestore.googleapis.com --project "${PROJECT_ID}"

ENV_VARS="GOOGLE_CLOUD_PROJECT=${PROJECT_ID},GOOGLE_CLOUD_LOCATION=global,GOOGLE_GENAI_USE_VERTEXAI=false,FIRESTORE_COLLECTION=spoilersafeguard_sessions"

if [[ -n "${GEMINI_SECRET_NAME:-}" ]]; then
  gcloud run deploy "${SERVICE_NAME}" \
    --source "${SCRIPT_DIR}" \
    --region "${REGION}" \
    --platform managed \
    --allow-unauthenticated \
    --port 8080 \
    --memory 512Mi \
    --cpu 1 \
    --concurrency 80 \
    --min-instances 0 \
    --max-instances 5 \
    --timeout 120 \
    --set-secrets "GEMINI_API_KEY=${GEMINI_SECRET_NAME}:latest" \
    --set-env-vars "${ENV_VARS}"
else
  gcloud run deploy "${SERVICE_NAME}" \
    --source "${SCRIPT_DIR}" \
    --region "${REGION}" \
    --platform managed \
    --allow-unauthenticated \
    --port 8080 \
    --memory 512Mi \
    --cpu 1 \
    --concurrency 80 \
    --min-instances 0 \
    --max-instances 5 \
    --timeout 120 \
    --set-env-vars "${ENV_VARS},GEMINI_API_KEY=${GEMINI_API_KEY}"
fi

SERVICE_URL="$(gcloud run services describe "${SERVICE_NAME}" --region "${REGION}" --project "${PROJECT_ID}" --format='value(status.url)')"
echo ""
echo "Live Cloud Run Service URL: ${SERVICE_URL}"
