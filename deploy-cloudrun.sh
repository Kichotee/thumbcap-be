gcloud builds submit --tag gcr.io/absolute-surf-476512-k6/thumbcap-be

gcloud run deploy upload-service \
  --image gcr.io/absolute-surf-476512-k6/thumbcap-be \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated
#   --service-account=sa-workflows@absolute-surf-476512-k6.iam.gserviceaccount.com \
#   --service-account=sa-vision@absolute-surf-476512-k6.iam.gserviceaccount.com \
#   --service-account=sa-imagen@absolute-surf-476512-k6.iam.gserviceaccount.com \
#   --service-account=sa-editor@absolute-surf-476512-k6.iam.gserviceaccount.com \
#   --service-account=sa-frame-extractor@absolute-surf-476512-k6.iam.gserviceaccount.com \
#   --service-account=speech-to-text@absolute-surf-476512-k6.iam.gserviceaccount.com \