import { Router } from "express";
import { UploadController } from "../../controllers/upload-controller.ts";

export class UploadRoutes {
  router;

  private routerController;
  constructor() {
    this.router = Router();
    this.initializeRoutes();
    this.routerController = new UploadController();
  }
  private initializeRoutes() {
    this.router.get("/get-upload-url", this.routerController.getSignedUrl);
    this.router.get("/process-upload", this.routerController.process);
  }
}
