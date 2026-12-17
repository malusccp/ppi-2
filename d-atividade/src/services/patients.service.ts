import { unlink } from "node:fs/promises";
import { join } from "node:path";
import { db } from "../database";
import { ConflictError, NotFoundError } from "../errors/HttpError";
import type { CreatePatientInput } from "../validation/patients.schemas";

type PatientRow = {
  id: number;
  name: string;
  birth_date: string;
  national_id: string;
  active: number;
  photo_url: string | null;
};

export type Patient = ReturnType<typeof toPatientJson>;

const SELECT_PATIENT = "SELECT id, name, birth_date, national_id, active, photo_url FROM patients";

function toPatientJson(row: PatientRow) {
  return {
    id: row.id,
    name: row.name,
    birthDate: row.birth_date,
    nationalId: row.national_id,
    active: row.active === 1,
    photoUrl: row.photo_url,
  };
}

function findRow(id: string | number) {
  return db.prepare(`${SELECT_PATIENT} WHERE id = ?`).get(id) as PatientRow | undefined;
}

export function list(): Patient[] {
  const rows = db.prepare(`${SELECT_PATIENT} ORDER BY name`).all() as PatientRow[];
  return rows.map(toPatientJson);
}

export function getById(id: string): Patient {
  const row = findRow(id);
  if (!row) {
    throw new NotFoundError("Paciente nao encontrado.");
  }
  return toPatientJson(row);
}

export function exists(id: string): boolean {
  return db.prepare("SELECT 1 FROM patients WHERE id = ?").get(id) !== undefined;
}

export function create(input: CreatePatientInput): Patient {
  const duplicate = db.prepare("SELECT id FROM patients WHERE national_id = ?").get(input.nationalId);
  if (duplicate) {
    throw new ConflictError("Ja existe um paciente com este CNS.");
  }

  const result = db
    .prepare(
      `INSERT INTO patients (name, birth_date, national_id, active)
       VALUES (?, ?, ?, 1)`
    )
    .run(input.name, input.birthDate, input.nationalId);

  return toPatientJson(findRow(Number(result.lastInsertRowid))!);
}

async function removeUpload(photoUrl: string) {
  const fileName = photoUrl.replace(/^\/uploads\//, "");
  await unlink(join(process.cwd(), "uploads", fileName)).catch(() => undefined);
}

export async function setPhoto(id: string, fileName: string): Promise<Patient> {
  const newUrl = `/uploads/${fileName}`;
  const row = findRow(id);

  if (!row) {
    await removeUpload(newUrl);
    throw new NotFoundError("Paciente nao encontrado.");
  }

  db.prepare("UPDATE patients SET photo_url = ? WHERE id = ?").run(newUrl, row.id);

  if (row.photo_url) {
    await removeUpload(row.photo_url);
  }

  return toPatientJson({ ...row, photo_url: newUrl });
}
