import { Router } from "express";
import uploadRoutes from "./upload-routes.js";  // Add .js extension

const router = Router();

// Mount upload routes directly
router.use("/", uploadRoutes);

export default router;