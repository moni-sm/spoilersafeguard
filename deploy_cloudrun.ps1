# Deploy SpoilerSafeGuard to Google Cloud Run
# Usage: .\deploy_cloudrun.ps1
# Requires Google Cloud CLI (gcloud) authenticated to project geminisprints26blr-3869

$ErrorActionPreference = "Stop"

$PROJECT_ID = "geminisprints26blr-3869"
$REGION = "us-central1"
$SERVICE_NAME = "spoilersafe-copilot"

# Resolve GEMINI_API_KEY from shell environment or local .env file
$GEMINI_API_KEY = $env:GEMINI_API_KEY
$ENV_FILE = Join-Path $PSScriptRoot ".env"

if (-not $GEMINI_API_KEY -and (Test-Path $ENV_FILE)) {
  foreach ($line in Get-Content $ENV_FILE) {
    $trimmed = $line.Trim()
    if ($trimmed -match '^GEMINI_API_KEY\s*=\s*(.+)$') {
      $GEMINI_API_KEY = $matches[1].Trim().Trim('"').Trim("'")
      break
    }
  }
}

if (-not $GEMINI_API_KEY -and -not $env:GEMINI_SECRET_NAME) {
  throw "GEMINI_API_KEY is not set in environment or .env (and GEMINI_SECRET_NAME is not set for Secret Manager)."
}

Write-Host "Deploying $SERVICE_NAME to Cloud Run ($PROJECT_ID / $REGION)..." -ForegroundColor Cyan

gcloud config set project $PROJECT_ID

Write-Host "Enabling Cloud Run, Cloud Build, Artifact Registry, and Firestore APIs..." -ForegroundColor Cyan
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com firestore.googleapis.com --project $PROJECT_ID

$envVars = @(
  "GOOGLE_CLOUD_PROJECT=$PROJECT_ID",
  "GOOGLE_CLOUD_LOCATION=global",
  "GOOGLE_GENAI_USE_VERTEXAI=false",
  "FIRESTORE_COLLECTION=spoilersafeguard_sessions"
)

if ($env:GEMINI_SECRET_NAME) {
  gcloud run deploy $SERVICE_NAME `
    --source . `
    --region $REGION `
    --platform managed `
    --allow-unauthenticated `
    --port 8080 `
    --memory 512Mi `
    --cpu 1 `
    --concurrency 80 `
    --min-instances 0 `
    --max-instances 5 `
    --timeout 120 `
    --set-secrets "GEMINI_API_KEY=$($env:GEMINI_SECRET_NAME):latest" `
    --set-env-vars ($envVars -join ",")
} else {
  $envVars += "GEMINI_API_KEY=$GEMINI_API_KEY"
  gcloud run deploy $SERVICE_NAME `
    --source . `
    --region $REGION `
    --platform managed `
    --allow-unauthenticated `
    --port 8080 `
    --memory 512Mi `
    --cpu 1 `
    --concurrency 80 `
    --min-instances 0 `
    --max-instances 5 `
    --timeout 120 `
    --set-env-vars ($envVars -join ",")
}

$SERVICE_URL = gcloud run services describe $SERVICE_NAME --region $REGION --project $PROJECT_ID --format="value(status.url)"
Write-Host "`nLive Cloud Run Service URL: $SERVICE_URL" -ForegroundColor Green
