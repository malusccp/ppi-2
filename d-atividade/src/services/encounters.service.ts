import { db } from "../database";
import { BadRequestError, NotFoundError } from "../errors/HttpError";
import * as patientsService from "./patients.service";

type EncounterRow = {
  id: number;
  patient_id: number;
  started_at: string;
  chief_complaint: string;
  notes: string | null;
};

export type CreateEncounterInput = {
  startedAt?: unknown;
  chiefComplaint?: unknown;
  notes?: unknown;
};

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

function toEncounterJson(row: EncounterRow) {
  return {
    id: row.id,
    patientId: row.patient_id,
    startedAt: row.started_at,
    chiefComplaint: row.chief_complaint,
    notes: row.notes,
  };
}

function filled(value: unknown): value is string {
  return typeof value === "string" && value.trim() !== "";
}

function ensurePatient(patientId: string) {
  if (!patientsService.exists(patientId)) {
    throw new NotFoundError("Paciente nao encontrado.");
  }
}

export function listByPatient(patientId: string) {
  ensurePatient(patientId);

  const rows = db
    .prepare(
      `SELECT id, patient_id, started_at, chief_complaint, notes
         FROM encounters
        WHERE patient_id = ?
        ORDER BY started_at DESC`
    )
    .all(patientId) as EncounterRow[];

  return rows.map(toEncounterJson);
}

export function create(patientId: string, input: CreateEncounterInput) {
  ensurePatient(patientId);

  const { startedAt, chiefComplaint, notes } = input;

  if (!filled(chiefComplaint)) {
    throw new BadRequestError("O campo 'chiefComplaint' e obrigatorio.");
  }
  if (!filled(startedAt) || !ISO_DATE_TIME.test(startedAt)) {
    throw new BadRequestError("O campo 'startedAt' e obrigatorio no formato AAAA-MM-DDTHH:MM.");
  }

  const result = db
    .prepare(
      `INSERT INTO encounters (patient_id, started_at, chief_complaint, notes)
       VALUES (?, ?, ?, ?)`
    )
    .run(patientId, startedAt, chiefComplaint.trim(), filled(notes) ? notes.trim() : null);

  const created = db
    .prepare(
      `SELECT id, patient_id, started_at, chief_complaint, notes
         FROM encounters WHERE id = ?`
    )
    .get(result.lastInsertRowid) as EncounterRow;

  return toEncounterJson(created);
}
