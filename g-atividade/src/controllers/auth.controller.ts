/**
 * Controller de identidade.
 */
import type { Request, Response } from "express";
import * as authService from "../services/auth.service";

export async function register(request: Request, response: Response) {
  const user = await authService.register(request.body);
  response.status(201).json(user);
}

export async function login(request: Request, response: Response) {
  response.status(200).json(await authService.login(request.body));
}

export async function me(request: Request, response: Response) {
  // requireAuth rodou antes: request.user existe.
  response.status(200).json(await authService.getCurrentUser(request.user!.id));
}
