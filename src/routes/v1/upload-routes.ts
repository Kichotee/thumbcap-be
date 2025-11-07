import { Router } from "express";
import { UploadController } from "../../controllers/upload-controller.js";  // Add .js extension

const router = Router();
const uploadController = new UploadController();

// Bind methods to preserve 'this' context
router.get("/get-upload-url", uploadController.getSignedUrl.bind(uploadController));
router.post("/process-upload", uploadController.process.bind(uploadController));

export default router;