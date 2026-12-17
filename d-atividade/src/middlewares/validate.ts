import type { RequestHandler } from "express";
import type { ZodTypeAny } from "zod";
import { BadRequestError } from "../errors/HttpError";

export function validate(schema: ZodTypeAny): RequestHandler {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body ?? {});

    if (!result.success) {
      const details: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const field = issue.path.join(".") || "body";
        details[field] ??= issue.message;
      }
      throw new BadRequestError("Dados invalidos. Corrija os campos indicados.", details);
    }

    req.body = result.data;
    next();
  };
}
