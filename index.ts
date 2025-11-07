import { UploadService } from "./services/upload.ts";
import express from "express";

// console.log("Hello, World!");

const app = express();

const port = process.env.PORT ? Number(process.env.PORT) : 8080;

app.listen(port,'0.0.0.0', () => {
  console.log(`Server listening on port ${port}`);
});
