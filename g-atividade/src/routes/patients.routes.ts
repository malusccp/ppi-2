/**
 * Rotas de Patient — a camada que só ROTEIA.
 * Método + caminho + esteira de middlewares + controller. Nada mais.
 *
 * Matriz de permissões: os três papéis veem e criam pacientes e
 * enviam foto — basta estar autenticado (recepção PRECISA criar).
 */
import { Router } from "express";
import * as patientsController from "../controllers/patients.controller";
import { validate } from "../middlewares/validate";
import { uploadPhoto } from "../middlewares/upload";
import { requireAuth } from "../middlewares/auth";
import { createPatientSchema } from "../validation/patients.schemas";

export const patientsRouter = Router();

patientsRouter.get("/", requireAuth, patientsController.list);
patientsRouter.get("/:id", requireAuth, patientsController.getById);
patientsRouter.post("/", requireAuth, validate(createPatientSchema), patientsController.create);
patientsRouter.post("/:id/photo", requireAuth, uploadPhoto.single("photo"), patientsController.uploadPhoto);
