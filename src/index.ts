import express from "express";
import routes from "./routes/index.js"; // Add .js extension
import { errorMiddleWare } from "./middleware/error.middleware.js";
import { UploadService } from "./services/upload.js";
import path from "node:path";

const uploadService = new UploadService();

// Local FFmpeg test: use absolute paths to avoid cwd issues
// (async () => {
//   try {
//     const inputPath = path.resolve(process.cwd(), "test.mp4");
//     const outputPath = path.join("./src/tmp", "test-frame.jpg");
//     const result = await uploadService.extractFrame(
//       inputPath,
//       outputPath,
//       "00:00:02"
//     );
//     console.log("Extracted frame to:", result);

//     // Verify output exists
//     const exists = (await import("node:fs")).default.existsSync(outputPath);
//     console.log("Output exists:", exists);
//   } catch (e: any) {
//     console.error("Local FFmpeg test failed:", e?.message || e);
//   }
// })();

const app = express();

// Parse JSON bodies
app.use(express.json());

// Simple request logger to help debug routing
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

// Mount API routes under /api
app.use("/api", routes);

// Health check
app.get("/", (_req, res) => res.send("OK"));

const port = process.env.PORT ? Number(process.env.PORT) : 8080;

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
  console.log("Available routes:");
  console.log("GET /");
  console.log("GET /api/__routes");
  console.log("GET /api/v1/get-upload-url");
  console.log("POST /api/v1/process-upload");
});

//@ts-ignore
app.use(errorMiddleWare);
