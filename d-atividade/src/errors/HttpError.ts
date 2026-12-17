export class HttpError extends Error {
  readonly statusCode: number;
  readonly details?: unknown;

  constructor(statusCode: number, message: string, details?: unknown) {
    super(message);
    this.name = new.target.name;
    this.statusCode = statusCode;
    this.details = details;
  }
}

export class BadRequestError extends HttpError {
  constructor(message = "Requisicao invalida.", details?: unknown) {
    super(400, message, details);
  }
}

export class NotFoundError extends HttpError {
  constructor(message = "Recurso nao encontrado.", details?: unknown) {
    super(404, message, details);
  }
}

export class ConflictError extends HttpError {
  constructor(message = "Conflito com o estado atual do recurso.", details?: unknown) {
    super(409, message, details);
  }
}

export class PayloadTooLargeError extends HttpError {
  constructor(message = "Arquivo grande demais.", details?: unknown) {
    super(413, message, details);
  }
}

export class UnprocessableEntityError extends HttpError {
  constructor(message = "Nao foi possivel processar a requisicao.", details?: unknown) {
    super(422, message, details);
  }
}
