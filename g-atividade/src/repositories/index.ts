// Único ponto que escolhe a implementação concreta de cada port.
// Os services importam daqui e só enxergam as interfaces.
import { PrismaEncountersRepository, type EncountersRepository } from "./encounters.repository";
import { PrismaMedicationsRepository, type MedicationsRepository } from "./medications.repository";
import { PrismaPatientsRepository, type PatientsRepository } from "./patients.repository";
export { DuplicateKeyError } from "./prisma";
import { PrismaUsersRepository, type UsersRepository } from "./users.repository";

export const patientsRepository: PatientsRepository = new PrismaPatientsRepository();
export const encountersRepository: EncountersRepository = new PrismaEncountersRepository();
export const medicationsRepository: MedicationsRepository = new PrismaMedicationsRepository();
export const usersRepository: UsersRepository = new PrismaUsersRepository();
