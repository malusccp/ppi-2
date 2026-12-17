import { Prisma, PrismaClient } from "@prisma/client";

export const prisma = new PrismaClient();

const MAX_INT = 2_147_483_647;

// Prisma Int é 32 bits e o SQLite não aceita id fracionário/NaN; fora disso
// o Prisma lança erro de validação (500) onde o esperado é "não encontrei" (404).
export function isValidId(id: number) {
  return Number.isInteger(id) && id >= 1 && id <= MAX_INT;
}

/** Violação de UNIQUE no banco, em termos que o service entende sem conhecer o Prisma. */
export class DuplicateKeyError extends Error {}

export async function translateUnique<T>(operation: Promise<T>): Promise<T> {
  try {
    return await operation;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new DuplicateKeyError();
    }
    throw error;
  }
}
