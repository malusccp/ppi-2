import type { Request, Response } from "express";
import { UnprocessableEntityError } from "../errors/HttpError";
import * as patientsService from "../services/patients.service";

type IdParams = { id: string };

export function list(_req: Request, res: Response) {
  res.status(200).json(patientsService.list());
}

export function getById(req: Request<IdParams>, res: Response) {
  res.status(200).json(patientsService.getById(req.params.id));
}

export function create(req: Request, res: Response) {
  const created = patientsService.create(req.body);
  res.status(201).json(created);
}

export async function uploadPhoto(req: Request<IdParams>, res: Response) {
  if (!req.file) {
    throw new UnprocessableEntityError("Envie a foto no campo 'photo' (multipart/form-data).");
  }

  const updated = await patientsService.setPhoto(req.params.id, req.file.filename);
  res.status(200).json(updated);
}
