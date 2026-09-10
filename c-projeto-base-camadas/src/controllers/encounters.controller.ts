/**
 * ============================================================
 * TODO 5 -- Controller de Encounter
 * ============================================================
 * Mesma regra do TODO 2: traduz HTTP <-> dominio, chama o
 * Service (TODO 6), nunca acessa o banco diretamente.
 *
 * Repare que aqui o id do paciente vem de req.params.id (por
 * causa do mergeParams no TODO 4) -- e nao de um :patientId
 * separado.
 *
 *   import { encountersService } from "../services/encounters.service.ts";
 *
 *   export const encountersController = {
 *     list(req, res) { ... },
 *     create(req, res) { ... },
 *   };
 * ============================================================
 */

import { encountersService } from "../services/encounters.service.ts";
import type { Request, Response } from "express";

export const encountersController = {
    list(req: Request, res: Response) {
    const id = req.params.id;

    if (typeof id !== "string") {
    res.status(400).json({ error: "Id do paciente e obrigatorio." });
    return;
    }
    
    const encounters = encountersService.list(id)
    res.status(200).json(encounters)
    },
    create(req: Request, res: Response) {
    const id = req.params.id;

    if (typeof id !== "string") {
    res.status(400).json({ error: "Id do paciente e obrigatorio." });
    return;
    }

    const { startedAt, chiefComplaint, notes } = req.body ?? {};

    const encounter = encountersService.create(id, {startedAt, chiefComplaint, notes});
    res.status(201).json(encounter);

    },
};