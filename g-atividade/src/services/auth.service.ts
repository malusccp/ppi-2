/**
 * Service de identidade: registro, login e "quem sou eu".
 * Não lê header nem conhece Request — recebe dados já validados
 * e devolve usuário/token. Ler o header é trabalho do middleware.
 */
import argon2 from "argon2";
import jwt from "jsonwebtoken";
import { ConflictError, UnauthorizedError } from "../errors/HttpError";
import { DuplicateKeyError, usersRepository } from "../repositories";
import type { LoginInput, RegisterInput, Role } from "../validation/auth.schemas";

/** O que o token comprova sobre quem chamou. Nada sensível: o payload do JWT é legível. */
export type AuthenticatedUser = {
  id: number;
  name: string;
  role: Role;
};

const INVALID_CREDENTIALS = "Credenciais inválidas.";
const DUPLICATE_EMAIL = "Já existe um usuário com este e-mail.";

export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET não definido no .env (copie de .env.example).");
  }
  return secret;
}

// Hash de uma senha qualquer, usado quando o e-mail não existe: assim o
// login gasta o mesmo tempo nos dois casos e o tempo de resposta não
// denuncia quais e-mails estão cadastrados.
let dummyHash: Promise<string> | undefined;
function getDummyHash() {
  dummyHash ??= argon2.hash("senha-que-nao-pertence-a-ninguem");
  return dummyHash;
}

export async function register(input: RegisterInput) {
  if (await usersRepository.existsByEmail(input.email)) {
    throw new ConflictError(DUPLICATE_EMAIL);
  }

  const passwordHash = await argon2.hash(input.password);
  try {
    return await usersRepository.create({
      name: input.name,
      email: input.email,
      role: input.role,
      passwordHash,
    });
  } catch (error) {
    if (error instanceof DuplicateKeyError) throw new ConflictError(DUPLICATE_EMAIL);
    throw error;
  }
}

export async function login(input: LoginInput) {
  const user = await usersRepository.findByEmailWithCredentials(input.email);
  const valid = user
    ? await argon2.verify(user.passwordHash, input.password)
    : await argon2.verify(await getDummyHash(), input.password).then(() => false);

  if (!user || !valid) {
    throw new UnauthorizedError(INVALID_CREDENTIALS);
  }

  const payload: AuthenticatedUser = { id: user.id, name: user.name, role: user.role };
  const token = jwt.sign(payload, getJwtSecret(), {
    expiresIn: (process.env.JWT_EXPIRES_IN ?? "15m") as jwt.SignOptions["expiresIn"],
  });

  return { token, user: { id: user.id, name: user.name, email: user.email, role: user.role } };
}

export async function getCurrentUser(id: number) {
  const user = await usersRepository.findById(id);
  if (!user) {
    // Token válido de um usuário que não existe mais.
    throw new UnauthorizedError("Sessão inválida.");
  }
  return user;
}
