import express from "express";
import routes from "./routes/index.js";  // Add .js extension
import { errorMiddleWare } from "./middleware/error.middleware.js";
import { UploadService } from "./services/upload.js";



const uploadService= new UploadService()
uploadService.extractFrame("./test.mp4", "../", "00:00:02")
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
app.use(errorMiddleWare)