export object_upload_workflow=myEventWorkflow
gcloud workflows deploy ${object_upload_workflow} --source=workflow.yaml --location=us-central1 --service-account=sa-workflows@absolute-surf-476512-k6.iam.gserviceaccount.com



gcloud run deploy Upload_Service \
  --image gcr.io/absolute-surf-476512-k6/thumbcap-be \
  --platform managed \
  --region us-central1 \
  --service-account=sa-workflows@absolute-surf-476512-k6.iam.gserviceaccount.com \
  --service-account=sa-vision@absolute-surf-476512-k6.iam.gserviceaccount.com \
  --service-account=sa-imagen@absolute-surf-476512-k6.iam.gserviceaccount.com \
  --service-account=sa-editor@absolute-surf-476512-k6.iam.gserviceaccount.com \
  --service-account=sa-frame-extractor@absolute-surf-476512-k6.iam.gserviceaccount.com \
  --service-account=speech-to-text@absolute-surf-476512-k6.iam.gserviceaccount.com\
  --allow-unauthenticated