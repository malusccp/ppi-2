import { db } from "../database";

export type Patient = {
  id: number;
  name: string;
  birthDate: string;
  nationalId: string;
  photoUrl: string | null;
  active: boolean;
};

export type NewPatient = {
  name: string;
  birthDate: string;
  nationalId: string;
};

export interface PatientsRepository {
  findAll(): Promise<Patient[]>;
  findById(id: number): Promise<Patient | null>;
  existsByNationalId(nationalId: string): Promise<boolean>;
  create(input: NewPatient): Promise<Patient>;
  updatePhoto(id: number, photoUrl: string): Promise<void>;
}

type PatientRow = {
  id: number;
  name: string;
  birth_date: string;
  national_id: string;
  photo_url: string | null;
  active: number;
};

function toPatient(row: PatientRow): Patient {
  return {
    id: row.id,
    name: row.name,
    birthDate: row.birth_date,
    nationalId: row.national_id,
    photoUrl: row.photo_url,
    active: row.active === 1,
  };
}

const SELECT = "SELECT id, name, birth_date, national_id, photo_url, active FROM patients";

export class SqlitePatientsRepository implements PatientsRepository {
  async findAll() {
    const rows = db.prepare(`${SELECT} ORDER BY name`).all() as PatientRow[];
    return rows.map(toPatient);
  }

  async findById(id: number) {
    const row = db.prepare(`${SELECT} WHERE id = ?`).get(id) as PatientRow | undefined;
    return row ? toPatient(row) : null;
  }

  async existsByNationalId(nationalId: string) {
    return db.prepare("SELECT 1 FROM patients WHERE national_id = ?").get(nationalId) !== undefined;
  }

  async create(input: NewPatient) {
    const result = db
      .prepare(
        `INSERT INTO patients (name, birth_date, national_id, active)
         VALUES (?, ?, ?, 1)`,
      )
      .run(input.name, input.birthDate, input.nationalId);

    return (await this.findById(Number(result.lastInsertRowid)))!;
  }

  async updatePhoto(id: number, photoUrl: string) {
    db.prepare("UPDATE patients SET photo_url = ? WHERE id = ?").run(photoUrl, id);
  }
}
