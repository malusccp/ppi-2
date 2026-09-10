/**
 * ============================================================
 * TODO 6 -- Service de Encounter
 * ============================================================
 * Migre para ca: a verificacao patientExists, a query de list
 * (ordenada por started_at DESC), a validacao + insert de
 * create, e a funcao toEncounterJson.
 *
 *   export const encountersService = {
 *     list(patientId: string) { ... },
 *     create(patientId: string, data: { startedAt: string; chiefComplaint: string; notes?: string }) { ... },
 *   };
 * ============================================================
 */

import { db } from "../db/database";
import { BadRequestError, NotFoundError } from "../errors/HttpError";


type EncounterRow = {
  id: number;
  patient_id: number;
  started_at: string;
  chief_complaint: string;
  notes: string | null;
};

function toEncounterJson(row: EncounterRow) {
  return {
    id: row.id,
    patientId: row.patient_id,
    startedAt: row.started_at,
    chiefComplaint: row.chief_complaint,
    notes: row.notes,
  };
}

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;


function isBlank(value: unknown): boolean {
  return typeof value !== "string" || value.trim() === "";
}

function patientExists(id: string): boolean {
  return db.prepare("SELECT 1 FROM patients WHERE id = ?").get(id) !== undefined;
}

export const encountersService = {
    list(patientId: string) {
    
    if (!patientExists(patientId)) {
        throw new NotFoundError("Paciente nao encontrado")
    }
    
    const rows = db
        .prepare(
          `SELECT id, patient_id, started_at, chief_complaint, notes
             FROM encounters
            WHERE patient_id = ?
            ORDER BY started_at DESC`
        )
        .all(patientId) as EncounterRow[];
    
    const encounters = rows.map(toEncounterJson)

    return encounters
    
    },
    create(patientId: string, data: { startedAt: string; chiefComplaint: string; notes?: string }) { 

    if (!patientExists(patientId)) {
        throw new NotFoundError("Paciente nao encontrado")
    }

    if (isBlank(data.chiefComplaint)) {
        throw new BadRequestError("O campo 'chiefComplaint' e obrigatorio.")
    }

    if(isBlank(data.startedAt) || !ISO_DATE_TIME.test(data.startedAt)) {
        throw new BadRequestError("O campo 'startedAt' e obrigatorio no formato AAAA-MM-DDTHH:MM.")
    }

    const notes = typeof data.notes !== "string" || data.notes.trim() === "" ? null : data.notes.trim();

    const result = db
        .prepare(
          `INSERT INTO encounters (patient_id, started_at, chief_complaint, notes)
           VALUES (?, ?, ?, ?)`
        )
        .run(patientId, data.startedAt, data.chiefComplaint.trim(), notes);
    
    const created = db
        .prepare(
          `SELECT id, patient_id, started_at, chief_complaint, notes
             FROM encounters WHERE id = ?`
        )
        .get(result.lastInsertRowid) as EncounterRow;
    
    const encounter = toEncounterJson(created);

    return encounter;
    

     },
}
