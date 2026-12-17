import type { Request, Response } from "express";
import * as encountersService from "../services/encounters.service";

type IdParams = { id: string };

export function list(req: Request<IdParams>, res: Response) {
  res.status(200).json(encountersService.listByPatient(req.params.id));
}

export function create(req: Request<IdParams>, res: Response) {
  const created = encountersService.create(req.params.id, req.body ?? {});
  res.status(201).json(created);
}
