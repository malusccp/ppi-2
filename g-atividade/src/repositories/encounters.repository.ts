import { isValidId, prisma } from "./prisma";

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

const SELECT = {
  id: true,
  patientId: true,
  startedAt: true,
  chiefComplaint: true,
  notes: true,
} as const;

export class PrismaEncountersRepository implements EncountersRepository {
  async findByPatient(patientId: number) {
    return prisma.encounter.findMany({
      where: { patientId },
      orderBy: { startedAt: "desc" },
      select: SELECT,
    });
  }

  async findById(id: number) {
    if (!isValidId(id)) return null;
    return prisma.encounter.findUnique({ where: { id }, select: SELECT });
  }

  async create(input: NewEncounter) {
    return prisma.encounter.create({ data: input, select: SELECT });
  }
}
