/**
 * Schemas de registro e login (AUTH-4).
 *
 * O registro exige senha com 8+ caracteres; o login NÃO valida
 * tamanho. Se o login respondesse 400 para senha curta, o atacante
 * ganharia uma resposta diferente de graça e aprenderia a regra de
 * senha sem gastar tentativa. No login toda falha de credencial
 * vira o mesmo 401 genérico (resposta completa no README).
 */
import { z } from "zod";

export const ROLES = ["admin", "profissional", "recepcao"] as const;
export type Role = (typeof ROLES)[number];

export const registerSchema = z.object({
  name: z
    .string({ error: "O campo 'name' é obrigatório." })
    .trim()
    .min(1, "O campo 'name' não pode ser vazio."),
  email: z
    .string({ error: "O campo 'email' é obrigatório." })
    .trim()
    .toLowerCase()
    .pipe(z.email("Informe um e-mail válido.")),
  password: z
    .string({ error: "O campo 'password' é obrigatório." })
    .min(8, "A senha precisa ter pelo menos 8 caracteres."),
  role: z.enum(ROLES, { error: "Papel deve ser admin, profissional ou recepcao." }),
});

export const loginSchema = z.object({
  email: z.string({ error: "O campo 'email' é obrigatório." }).trim().toLowerCase(),
  password: z.string({ error: "O campo 'password' é obrigatório." }),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
