# Deploy SpoilerSafe Co-Pilot to Google Cloud Run
# Usage: .\deploy_cloudrun.ps1
# Requires Google Cloud CLI (gcloud) authenticated to project geminisprints26blr-3869

$PROJECT_ID = "geminisprints26blr-3869"
$REGION = "us-central1"
$SERVICE_NAME = "spoilersafe-copilot"

Write-Host "Deploying $SERVICE_NAME to Cloud Run ($PROJECT_ID / $REGION)..." -ForegroundColor Cyan

gcloud config set project $PROJECT_ID

gcloud run deploy $SERVICE_NAME `
  --source . `
  --region $REGION `
  --platform managed `
  --allow-unauthenticated `
  --set-env-vars "GOOGLE_CLOUD_PROJECT=$PROJECT_ID,GOOGLE_CLOUD_LOCATION=global,FIRESTORE_COLLECTION=spoilersafe_sessions"
