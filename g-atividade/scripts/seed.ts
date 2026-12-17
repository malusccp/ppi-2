/**
 * Seed do banco, chamado pelo `prisma migrate reset` (npm run db:reset).
 * O esquema vem das migrations (OP-1); aqui entram só os dados de
 * database/seed.sql, que continua sendo a fonte dos dados fictícios.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const seed = readFileSync(join(process.cwd(), "database", "seed.sql"), "utf8");
const statements = seed
  .split(";")
  .map((statement) => statement.replace(/^\s*--.*$/gm, "").trim())
  .filter(Boolean);

for (const statement of statements) {
  await prisma.$executeRawUnsafe(statement);
}

const total = await prisma.patient.count();
console.log(`Pacientes inseridos: ${total}`);
await prisma.$disconnect();
