/**
 * Controller de Encounter.
 * A checagem "paciente existe?" já é do service (404) — o controller
 * não precisa (nem pode) consultar o banco (ARQ-4).
 */
import type { Request, Response } from "express";
import * as encountersService from "../services/encounters.service";

export async function listByPatient(request: Request, response: Response) {
  const encounters = await encountersService.listEncountersByPatient(Number(request.params.id));
  response.status(200).json(encounters);
}

export async function create(request: Request, response: Response) {
  const created = await encountersService.createEncounter(
    Number(request.params.id),
    request.body,
    request.user!,
  );
  response.status(201).json(created);
}
