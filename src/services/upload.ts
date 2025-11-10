import { Storage } from "@google-cloud/storage";
import { exec } from "child_process";
import { promisify } from "util";
// Assuming keyfile is a JSON object with 'client_email' and 'private_key' -use locally
import keyfile from "../absolute-surf-476512-k6-ea5d2e88dba5.json" with {type:"json"};
import { AppAPIError } from "../utils/api-message.js";
import ffmpeg from "fluent-ffmpeg";
import ffmpegStatic from "ffmpeg-static";
import fs from "node:fs";
import path from "node:path";

export class UploadService {
  private storage: Storage;
  private bucketName: string = "";
  execPromise = promisify(exec);

  // The imported keyfile contents are available directly here
  
  private credentials: { client_email: string; private_key: string }=keyfile;

  constructor() {

    if (ffmpegStatic) {
            ffmpeg.setFfmpegPath(ffmpegStatic);
        } else {
             // Handle case where ffmpegStatic might be undefined/not found
             console.error("FFmpeg static binary path not found!");
        }
    // const keyfilePath = path.resolve(
    //   process.cwd(),
    //   "src/absolute-surf-476512-k6-ea5d2e88dba5.json"
    // );
    // const raw = fs.readFileSync(keyfilePath, "utf-8");
    this.credentials = keyfile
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

  async extractFrame(inputPath: string, outputPath: string, time: string) {
    return new Promise((resolve, reject) => {
      ffmpeg(inputPath)
        .setStartTime(time)
        .frames(1)
        .outputOptions("-f", "image2")
        .on("end", () => resolve(outputPath))
        .on("error", (err) => reject(new Error("FFmpeg error: " + err.message)))
        .save(outputPath);
    });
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

    const baseName = objectName.split("/").pop() || objectName;

    const originalBaseName = baseName;

    // 1. Remove file extension (if present)
    const nameWithoutExt =
      originalBaseName.split(".").slice(0, -1).join(".") || originalBaseName;

    // 2. Sanitize and create the temporary filename
    const safeBaseName = nameWithoutExt
      .toLowerCase() // Convert to lowercase (optional, but good practice)
      .replace(/\s+/g, "-") // Replace spaces with hyphens
      .replace(/[^\w-]/g, "_");

    // A safe, simple path in the temporary directory
    const tempVideoPath = `${tempDir}/${safeBaseName}`;
    const tempFramePath = `${tempDir}/processed-frame.jpg`;
    // ...
    // Update the FFmpeg command to use the safe video path

    const bucket = this.storage.bucket(bucketName);

    const file = bucket.file(objectName);
    // const ffmpegCommand = `ffmpeg -ss 00:00:02 -i ${tempVideoPath} -frames:v 1 ${tempFramePath}`;

    await this.extractFrame(tempVideoPath, tempFramePath, "00:00:02");
    try {
      // 1. Download
      await file.download({ destination: tempVideoPath });
      console.log(`Downloaded ${objectName} to ${tempVideoPath}`);


      await this.extractFrame(tempVideoPath, tempFramePath, "00:00:02");
      console.log(`Extracted frame to ${tempFramePath}`);

      // 2. Execute FFmpeg (Placeholder for synchronous execution logic)
      // **This part needs to be replaced with a reliable promise-based FFmpeg execution.**
      // For demonstration, we use a simple synchronous placeholder:
      // You would typically use 'exec' or 'fluent-ffmpeg' here.
      // const { stdout, stderr } = await this.execPromise(ffmpegCommand);
      // if (stderr) {
      //   console.error("FFmpeg stderr:", stderr);
      //   // Treat errors in stderr as a failure
      //   throw new Error(`FFmpeg processing error: ${stderr}`);
      // }

      // --- END FFMPEG EXECUTION ---

      // 3. Upload
      const destinationPath = `processed/${objectName.split("/").pop()}.jpg`;
      await bucket.upload(tempFramePath, { destination: destinationPath });
      console.log(`Uploaded frame to ${destinationPath}`);

      // Return the final path for the workflow
      return `gs://${bucketName}/${destinationPath}`;
    } catch (e: any) {
      console.error("Error in downloadAndProcess:", e);
      // Important: Re-throw to be caught by the Express error handler (Step 2)
      throw new Error(`Video processing failed. ${e.message}`);
    } finally {
      try {
        await fs.unlink(tempVideoPath, () => {
          console.log("cleanup process");
        }); // Catch error if file doesn't exist
        await fs.unlink(tempFramePath, () => {
          console.log("Files removed");
        });
        console.log(`Cleaned up temp files.`);
      } catch (cleanupError) {
        console.warn("Cleanup failed, proceeding anyway:", cleanupError);
      }
    }
  }
}
