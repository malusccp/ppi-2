/**
 * Service de Patient — a camada que DECIDE.
 * Acesso a dados e tradução de formato moram no repository;
 * aqui ficam só as regras (404, CNS único).
 */
import { ConflictError, NotFoundError } from "../errors/HttpError";
import { DuplicateKeyError, patientsRepository } from "../repositories";
import type { CreatePatientInput } from "../validation/patients.schemas";

const DUPLICATE_CNS = "Já existe um paciente com este CNS.";

export async function listPatients() {
  return patientsRepository.findAll();
}

export async function getPatientById(id: number) {
  const patient = await patientsRepository.findById(id);
  if (!patient) {
    throw new NotFoundError("Paciente não encontrado.");
  }
  return patient;
}

export async function createPatient(input: CreatePatientInput) {
  // Invariante N1: CNS único. A checagem prévia dá a resposta rápida; o UNIQUE
  // do banco cobre duas requisições simultâneas que passem juntas por ela.
  if (await patientsRepository.existsByNationalId(input.nationalId)) {
    throw new ConflictError(DUPLICATE_CNS);
  }
  try {
    return await patientsRepository.create(input);
  } catch (error) {
    if (error instanceof DuplicateKeyError) throw new ConflictError(DUPLICATE_CNS);
    throw error;
  }
}

export async function setPatientPhoto(id: number, photoUrl: string) {
  await getPatientById(id);
  await patientsRepository.updatePhoto(id, photoUrl);
  return getPatientById(id);
}
