/**
 * Service de Encounter.
 *
 * TODO AUTH-8 — (parte NÃO guiada) quando `professional_id`
 * existir em encounters, `createEncounter` passa a registrar
 * QUEM registrou — e nasce aqui a regra de domínio da matriz
 * de permissões que middleware nenhum resolve sozinho.
 */
import { NotFoundError } from "../errors/HttpError";
import { encountersRepository } from "../repositories";
import { getPatientById } from "./patients.service";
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

export async function createEncounter(patientId: number, input: CreateEncounterInput) {
  await getPatientById(patientId);
  return encountersRepository.create({
    patientId,
    startedAt: input.startedAt,
    chiefComplaint: input.chiefComplaint,
    notes: input.notes ?? null,
  });
}
