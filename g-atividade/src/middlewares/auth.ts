/**
 * ============================================================
 * TRILHA AUTH — o guarda na porta
 * ------------------------------------------------------------
 * Na Arquitetura Hexagonal, este arquivo é um ADAPTER DE ENTRADA:
 * traduz o header HTTP em "quem é o usuário" (requireAuth) e barra
 * por PAPEL (requireRole). Regra que depende do dado (ex.: "só quem
 * registrou o atendimento prescreve") não cabe aqui: mora no service.
 * ============================================================
 */
import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { ForbiddenError, UnauthorizedError } from "../errors/HttpError";
import { getJwtSecret, type AuthenticatedUser } from "../services/auth.service";
import { ROLES, type Role } from "../validation/auth.schemas";

export type { AuthenticatedUser };

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

function isAuthenticatedUser(payload: unknown): payload is AuthenticatedUser {
  if (typeof payload !== "object" || payload === null) return false;
  const { id, name, role } = payload as Record<string, unknown>;
  return (
    typeof id === "number" &&
    typeof name === "string" &&
    ROLES.includes(role as Role)
  );
}

export function requireAuth(request: Request, _response: Response, next: NextFunction) {
  const [scheme, token] = request.headers.authorization?.trim().split(/\s+/) ?? [];
  if (scheme?.toLowerCase() !== "bearer" || !token) {
    throw new UnauthorizedError("Envie o token no header Authorization: Bearer <token>.");
  }

  const secret = getJwtSecret();
  let payload: unknown;
  try {
    // jwt.verify LANÇA para assinatura inválida e token expirado; aqui isso vira 401, não 500.
    payload = jwt.verify(token, secret, { algorithms: ["HS256"] });
  } catch {
    throw new UnauthorizedError("Token inválido ou expirado.");
  }

  if (!isAuthenticatedUser(payload)) {
    throw new UnauthorizedError("Token inválido ou expirado.");
  }

  request.user = { id: payload.id, name: payload.name, role: payload.role };
  next();
}

// AUTH-6: autorização por papel. Usar sempre depois de requireAuth.
export function requireRole(...allowed: Role[]) {
  return (request: Request, _response: Response, next: NextFunction) => {
    if (!request.user) {
      throw new UnauthorizedError();
    }
    if (!allowed.includes(request.user.role)) {
      throw new ForbiddenError();
    }
    next();
  };
}
