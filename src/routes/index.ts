import { Router } from "express";
import v1Routes from "./v1/index.js"; // Add .js extension

const router = Router();

router.use("/v1", v1Routes);

// Debug route to list all registered routes
router.get("/__routes", (_req, res) => {
  res.json({
    routes: [
      "GET /api/__routes",
      "GET /api/v1/get-upload-url",
      "POST /api/v1/process-upload",
    ],
  });
});

export default router;
