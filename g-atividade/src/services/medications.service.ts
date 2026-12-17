/**
 * Service de MedicationRequest (a prescrição de um atendimento).
 *
 * A regra "só o profissional que registrou o atendimento prescreve
 * nele" mora AQUI, não no middleware: para decidir é preciso ler o
 * atendimento no banco, e o middleware só conhece o crachá (papel).
 */
import { ForbiddenError } from "../errors/HttpError";
import { medicationsRepository } from "../repositories";
import { getEncounterById } from "./encounters.service";
import type { AuthenticatedUser } from "./auth.service";
import type { CreateMedicationInput } from "../validation/medications.schemas";

export async function listMedicationsByEncounter(encounterId: number) {
  await getEncounterById(encounterId);
  return medicationsRepository.findByEncounter(encounterId);
}

export async function createMedication(
  encounterId: number,
  input: CreateMedicationInput,
  prescriber: AuthenticatedUser,
) {
  const encounter = await getEncounterById(encounterId);

  // Invariante N2. O papel também é barrado na rota; repetir aqui mantém
  // a regra verdadeira para qualquer outra porta que chame este service.
  if (prescriber.role !== "profissional" || encounter.professionalId !== prescriber.id) {
    throw new ForbiddenError("Só o profissional que registrou o atendimento pode prescrever nele.");
  }

  return medicationsRepository.create({
    encounterId,
    medication: input.medication,
    dosage: input.dosage,
  });
}
