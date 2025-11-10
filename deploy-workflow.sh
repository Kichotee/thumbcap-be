object_upload_workflow="my-file-processor"

# Then, run the command
gcloud workflows deploy "${object_upload_workflow}" \
  --location=us-central1 \
  --source=workflow.yaml \
  --service-account=sa-workflows@absolute-surf-476512-k6.iam.gserviceaccount.com

