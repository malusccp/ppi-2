import { prisma } from "./prisma";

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

const SELECT = { id: true, encounterId: true, medication: true, dosage: true } as const;

export class PrismaMedicationsRepository implements MedicationsRepository {
  async findByEncounter(encounterId: number) {
    return prisma.medication.findMany({
      where: { encounterId },
      orderBy: { id: "asc" },
      select: SELECT,
    });
  }

  async create(input: NewMedication) {
    return prisma.medication.create({ data: input, select: SELECT });
  }
}
