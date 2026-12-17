/**
 * As portas da identidade (AUTH-3).
 *   POST /api/auth/register  -> 201 (a senha nunca volta na resposta)
 *   POST /api/auth/login     -> 200 { token, user }
 *   GET  /api/auth/me        -> o usuário do token (protegida)
 */
import { Router } from "express";
import * as authController from "../controllers/auth.controller";
import { requireAuth } from "../middlewares/auth";
import { validate } from "../middlewares/validate";
import { loginSchema, registerSchema } from "../validation/auth.schemas";

export const authRouter = Router();

authRouter.post("/register", validate(registerSchema), authController.register);
authRouter.post("/login", validate(loginSchema), authController.login);
authRouter.get("/me", requireAuth, authController.me);
