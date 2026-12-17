import { Router } from "express";
import * as encountersController from "../controllers/encounters.controller";

export const encountersRouter = Router({ mergeParams: true });

encountersRouter.get("/", encountersController.list);
encountersRouter.post("/", encountersController.create);
