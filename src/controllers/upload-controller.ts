import { Application, Request, Response } from "express";
import { UploadService } from "../services/upload.js";
import { ApiError } from "@google-cloud/storage";
import { AppAPIError } from "../utils/api-message.js";

export class UploadController {
  private uploadService;
  constructor() {
    this.uploadService = new UploadService();
  }

  getSignedUrl = async (req: Request, res: Response): Promise<void> => {
    try {
      const uploadServiceTest = new UploadService();

      const url = await uploadServiceTest.uploadFile(
        req.query.filename as string
      );

      res.status(200).json({
        data: {
          url,
        },
      });
    } catch (error: any) {
      throw new AppAPIError({
        statusCode: error?.statusCode || 500,
        message: error?.message || "",
      });
    }
  };

  process = async (req: Request, res: Response): Promise<void> => {
    const { bucket, object } = req.body;

    if (!bucket || !object) {
      res.status(400).send("Missing bucket or object name in request body.");
    }

    try {
      const result = await this.uploadService.downloadAndProcess(
        bucket,
        object
      );

      // Success response tells the workflow to proceed to the next step.
      res.status(200).json({
        status: "Processing initiated/completed",
        file: object,
        processedPath: result, // Assuming your function returns the new GCS path
      });
    } catch (error) {
      // Failure response allows the workflow to implement error handling/retries.
      console.error("Processing failed:", error);
      res.status(500).send("Video processing failed.");
    }
  };
}
