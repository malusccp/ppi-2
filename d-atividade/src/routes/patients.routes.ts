import { Router } from "express";
import * as patientsController from "../controllers/patients.controller";
import { upload, verifyImageContent } from "../middlewares/upload";
import { validate } from "../middlewares/validate";
import { createPatientSchema } from "../validation/patients.schemas";
import { encountersRouter } from "./encounters.routes";

export const patientsRouter = Router();

patientsRouter.get("/", patientsController.list);
patientsRouter.get("/:id", patientsController.getById);
patientsRouter.post("/", validate(createPatientSchema), patientsController.create);
patientsRouter.post("/:id/photo", upload.single("photo"), verifyImageContent, patientsController.uploadPhoto);

patientsRouter.use("/:id/encounters", encountersRouter);
