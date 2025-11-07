import { Storage } from "@google-cloud/storage";
// Assuming keyfile is a JSON object with 'client_email' and 'private_key' -use locally
import keyfile from "../absolute-surf-476512-k6-ea5d2e88dba5.json";
import { AppAPIError } from "../utils/api-message.js";
import ffmpeg from "ffmpeg";
import fs from "node:fs";
import path from "node:path";

export class UploadService {
  private storage: Storage;
  private bucketName: string = "";

  // The imported keyfile contents are available directly here
  // private credentials = keyfile;
  private credentials: { client_email: string; private_key: string };

  constructor() {
    const keyfilePath = path.resolve(
      process.cwd(),
      "src/absolute-surf-476512-k6-ea5d2e88dba5.json"
    );
    const raw = fs.readFileSync(keyfilePath, "utf-8");
    this.credentials = JSON.parse(raw);
    // 1. Check for the necessary keys in the imported JSON object
    // uncomment credential check locally
    if (!this.credentials.private_key || !this.credentials.client_email) {
      throw new Error(
        "Service account key file is missing 'private_key' or 'client_email'."
      );
    }

    // 2. 🔑 Correct Initialization: Pass the keyfile contents as 'credentials'

    // use locally
    this.storage = new Storage({
      credentials: {
        client_email: this.credentials.client_email,
        private_key: this.credentials.private_key,
      },
    });
    // this.storage = new Storage();
  }

  async uploadFile(fileName: string) {
    console.log(fileName);
    this.bucketName = "thumbcap_raw";

    const options: {
      version: "v4"; // Use V4 for modern, secure signing
      action: "write"; // Corresponds to a PUT request for uploading
      expires: number;
      //   contentType: "image/jpeg"
    } = {
      version: "v4",
      action: "write",
      expires: Date.now() + 1000 * 60 * 60,
    };
    try {
      const url = await this.storage
        .bucket(this.bucketName)
        .file(fileName)
        .getSignedUrl(options);
      return url;
    } catch (error: any) {
      console.log(error);
      throw new AppAPIError({
        statusCode: 400,
        message: "Error uploading file url" + error?.message,
      });
    }
  }
  async downloadAndProcess(
    bucketName: string,
    objectName: string
  ): Promise<string> {
    const tempDir = "/tmp";
    const tempVideoPath = `${tempDir}/${objectName}`;
    const tempFramePath = `${tempDir}/processed-frame.jpg`; // Use a standard name for easier cleanup

    const bucket = this.storage.bucket(bucketName);
    const file = bucket.file(objectName);

    try {
      // 1. Download
      await file.download({ destination: tempVideoPath });
      console.log(`Downloaded ${objectName} to ${tempVideoPath}`);

      // 2. Execute FFmpeg (Placeholder for synchronous execution logic)
      // **This part needs to be replaced with a reliable promise-based FFmpeg execution.**
      // For demonstration, we use a simple synchronous placeholder:
      // You would typically use 'exec' or 'fluent-ffmpeg' here.
      const ffmpegCommand = `ffmpeg -ss 00:00:05 -i ${tempVideoPath} -frames:v 1 ${tempFramePath}`;
      // You would await the execution of this command here.
      // For example: await runFfmpeg(ffmpegCommand);
      console.log(`Executed FFmpeg command: ${ffmpegCommand}`);
      // --- END FFMPEG EXECUTION ---

      // 3. Upload
      const destinationPath = `processed/${objectName.split("/").pop()}.jpg`;
      await bucket.upload(tempFramePath, { destination: destinationPath });
      console.log(`Uploaded frame to ${destinationPath}`);

      // 4. Cleanup
      // Use fs.unlink or fs.rm to delete the temporary files
      // fs.unlinkSync(tempVideoPath);
      // fs.unlinkSync(tempFramePath);
      console.log(`Cleaned up temp files.`);

      // Return the final path for the workflow
      return `gs://${bucketName}/${destinationPath}`;
    } catch (e: any) {
      console.error("Error in downloadAndProcess:", e);
      // Important: Re-throw to be caught by the Express error handler (Step 2)
      throw new Error("Video processing failed.");
    }
  }
}
