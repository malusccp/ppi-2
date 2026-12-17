/**
 * Service de MedicationRequest (a prescrição de um atendimento).
 * Recebe o id já traduzido pelo controller: o service não sabe que
 * existe Request (ARQ-5).
 */
import { medicationsRepository } from "../repositories";
import { getEncounterById } from "./encounters.service";
import type { CreateMedicationInput } from "../validation/medications.schemas";

export async function listMedicationsByEncounter(encounterId: number) {
  await getEncounterById(encounterId);
  return medicationsRepository.findByEncounter(encounterId);
}

export async function createMedication(encounterId: number, input: CreateMedicationInput) {
  await getEncounterById(encounterId);
  return medicationsRepository.create({
    encounterId,
    medication: input.medication,
    dosage: input.dosage,
  });
}
