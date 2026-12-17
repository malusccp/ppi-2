import { db } from "../database";

export type Encounter = {
  id: number;
  patientId: number;
  startedAt: string;
  chiefComplaint: string;
  notes: string | null;
};

export type NewEncounter = {
  patientId: number;
  startedAt: string;
  chiefComplaint: string;
  notes: string | null;
};

export interface EncountersRepository {
  findByPatient(patientId: number): Promise<Encounter[]>;
  findById(id: number): Promise<Encounter | null>;
  create(input: NewEncounter): Promise<Encounter>;
}

type EncounterRow = {
  id: number;
  patient_id: number;
  started_at: string;
  chief_complaint: string;
  notes: string | null;
};

function toEncounter(row: EncounterRow): Encounter {
  return {
    id: row.id,
    patientId: row.patient_id,
    startedAt: row.started_at,
    chiefComplaint: row.chief_complaint,
    notes: row.notes,
  };
}

const SELECT = "SELECT id, patient_id, started_at, chief_complaint, notes FROM encounters";

export class SqliteEncountersRepository implements EncountersRepository {
  async findByPatient(patientId: number) {
    const rows = db
      .prepare(`${SELECT} WHERE patient_id = ? ORDER BY started_at DESC`)
      .all(patientId) as EncounterRow[];
    return rows.map(toEncounter);
  }

  async findById(id: number) {
    const row = db.prepare(`${SELECT} WHERE id = ?`).get(id) as EncounterRow | undefined;
    return row ? toEncounter(row) : null;
  }

  async create(input: NewEncounter) {
    const result = db
      .prepare(
        `INSERT INTO encounters (patient_id, started_at, chief_complaint, notes)
         VALUES (?, ?, ?, ?)`,
      )
      .run(input.patientId, input.startedAt, input.chiefComplaint, input.notes);

    return (await this.findById(Number(result.lastInsertRowid)))!;
  }
}
