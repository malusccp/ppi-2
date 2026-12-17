/**
 * Service de Encounter.
 * AUTH-8: o atendimento guarda QUEM o registrou (professionalId).
 * É esse dado que permite a regra de domínio da prescrição.
 */
import { NotFoundError } from "../errors/HttpError";
import { encountersRepository } from "../repositories";
import { getPatientById } from "./patients.service";
import type { AuthenticatedUser } from "./auth.service";
import type { CreateEncounterInput } from "../validation/encounters.schemas";

export async function listEncountersByPatient(patientId: number) {
  await getPatientById(patientId);
  return encountersRepository.findByPatient(patientId);
}

export async function getEncounterById(id: number) {
  const encounter = await encountersRepository.findById(id);
  if (!encounter) {
    throw new NotFoundError("Atendimento não encontrado.");
  }
  return encounter;
}

export async function createEncounter(
  patientId: number,
  input: CreateEncounterInput,
  author: AuthenticatedUser,
) {
  await getPatientById(patientId);
  return encountersRepository.create({
    patientId,
    startedAt: input.startedAt,
    chiefComplaint: input.chiefComplaint,
    notes: input.notes ?? null,
    professionalId: author.id,
  });
}
