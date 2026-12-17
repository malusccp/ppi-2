/**
 * Service de Patient — a camada que DECIDE.
 * Acesso a dados e tradução de formato moram no repository;
 * aqui ficam só as regras (404, CNS único).
 */
import { ConflictError, NotFoundError } from "../errors/HttpError";
import { patientsRepository } from "../repositories";
import type { CreatePatientInput } from "../validation/patients.schemas";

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
  // Invariante N1: CNS único. O UNIQUE do banco continua como última linha de defesa.
  if (await patientsRepository.existsByNationalId(input.nationalId)) {
    throw new ConflictError("Já existe um paciente com este CNS.");
  }
  return patientsRepository.create(input);
}

export async function setPatientPhoto(id: number, photoUrl: string) {
  await getPatientById(id);
  await patientsRepository.updatePhoto(id, photoUrl);
  return getPatientById(id);
}
