import { db } from "../database";

export type Medication = {
  id: number;
  encounterId: number;
  medication: string;
  dosage: string;
};

export type NewMedication = Omit<Medication, "id">;

export interface MedicationsRepository {
  findByEncounter(encounterId: number): Promise<Medication[]>;
  create(input: NewMedication): Promise<Medication>;
}

type MedicationRow = {
  id: number;
  encounter_id: number;
  medication: string;
  dosage: string;
};

function toMedication(row: MedicationRow): Medication {
  return {
    id: row.id,
    encounterId: row.encounter_id,
    medication: row.medication,
    dosage: row.dosage,
  };
}

const SELECT = "SELECT id, encounter_id, medication, dosage FROM medication_requests";

export class SqliteMedicationsRepository implements MedicationsRepository {
  async findByEncounter(encounterId: number) {
    const rows = db
      .prepare(`${SELECT} WHERE encounter_id = ? ORDER BY id`)
      .all(encounterId) as MedicationRow[];
    return rows.map(toMedication);
  }

  async create(input: NewMedication) {
    const result = db
      .prepare(
        `INSERT INTO medication_requests (encounter_id, medication, dosage)
         VALUES (?, ?, ?)`,
      )
      .run(input.encounterId, input.medication, input.dosage);

    const row = db.prepare(`${SELECT} WHERE id = ?`).get(result.lastInsertRowid) as MedicationRow;
    return toMedication(row);
  }
}
