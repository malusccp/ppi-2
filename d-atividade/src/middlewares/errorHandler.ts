import type { ErrorRequestHandler } from "express";
import { MulterError } from "multer";
import { BadRequestError, HttpError, PayloadTooLargeError } from "../errors/HttpError";

function toHttpError(err: unknown): HttpError {
  if (err instanceof HttpError) {
    return err;
  }

  if (err instanceof MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return new PayloadTooLargeError("A foto deve ter no maximo 2MB.");
    }
    return new BadRequestError(`Falha no upload: ${err.message}.`, { field: err.field ?? null });
  }

  // express.json() marca o JSON malformado com type = "entity.parse.failed"
  if (typeof err === "object" && err !== null && "type" in err && err.type === "entity.parse.failed") {
    return new BadRequestError("O corpo da requisicao nao e um JSON valido.");
  }

  console.error(err);
  return new HttpError(500, "Erro interno do servidor.");
}

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const error = toHttpError(err);

  res.status(error.statusCode).json({
    error: {
      message: error.message,
      statusCode: error.statusCode,
      details: error.details ?? null,
    },
  });
};
