import { isValidId, prisma, translateUnique } from "./prisma";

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

type PatientRecord = {
  id: number;
  name: string;
  birthDate: string;
  nationalId: string;
  photoUrl: string | null;
  active: number;
};

// active continua 0/1 no SQLite: a conversão para boolean é deste adapter.
function toPatient(record: PatientRecord): Patient {
  return { ...record, active: record.active === 1 };
}

export class PrismaPatientsRepository implements PatientsRepository {
  async findAll() {
    const records = await prisma.patient.findMany({ orderBy: { name: "asc" } });
    return records.map(toPatient);
  }

  async findById(id: number) {
    if (!isValidId(id)) return null;
    const record = await prisma.patient.findUnique({ where: { id } });
    return record ? toPatient(record) : null;
  }

  async existsByNationalId(nationalId: string) {
    const record = await prisma.patient.findUnique({ where: { nationalId }, select: { id: true } });
    return record !== null;
  }

  async create(input: NewPatient) {
    const record = await translateUnique(prisma.patient.create({ data: { ...input, active: 1 } }));
    return toPatient(record);
  }

  async updatePhoto(id: number, photoUrl: string) {
    await prisma.patient.update({ where: { id }, data: { photoUrl } });
  }
}
