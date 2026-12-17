/**
 * Rotas de MedicationRequest, aninhadas em
 * /api/encounters/:encounterId/medications.
 */
import { Router } from "express";
import * as medicationsController from "../controllers/medications.controller";
import { validate } from "../middlewares/validate";
import { requireAuth } from "../middlewares/auth";
import { createMedicationSchema } from "../validation/medications.schemas";

export const medicationsRouter = Router({ mergeParams: true });

medicationsRouter.get("/", requireAuth, medicationsController.listByEncounter);
medicationsRouter.post("/", requireAuth, validate(createMedicationSchema), medicationsController.create);
