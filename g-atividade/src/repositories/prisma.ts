import { PrismaClient } from "@prisma/client";

export const prisma = new PrismaClient();

// O SQLite não aceita id fracionário/NaN; sem esta checagem o Prisma lança
// erro de validação (500) onde o comportamento esperado é "não encontrei" (404).
export function isValidId(id: number) {
  return Number.isInteger(id);
}
