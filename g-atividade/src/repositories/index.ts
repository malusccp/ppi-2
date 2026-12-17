// Único ponto que escolhe a implementação concreta de cada port.
// Os services importam daqui e só enxergam as interfaces.
import { SqliteEncountersRepository, type EncountersRepository } from "./encounters.repository";
import { SqliteMedicationsRepository, type MedicationsRepository } from "./medications.repository";
import { SqlitePatientsRepository, type PatientsRepository } from "./patients.repository";

export const patientsRepository: PatientsRepository = new SqlitePatientsRepository();
export const encountersRepository: EncountersRepository = new SqliteEncountersRepository();
export const medicationsRepository: MedicationsRepository = new SqliteMedicationsRepository();
