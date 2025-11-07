import { Router } from "express";
import { UploadRoutes } from "./upload-routes.ts";

const V1Router = Router();

V1Router.use("/upload", new UploadRoutes().router);


export default V1Router 