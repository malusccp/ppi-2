import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { open, unlink } from "node:fs/promises";
import { join } from "node:path";
import type { RequestHandler } from "express";
import multer from "multer";
import { UnprocessableEntityError } from "../errors/HttpError";

export const UPLOAD_DIR = join(process.cwd(), "uploads");
mkdirSync(UPLOAD_DIR, { recursive: true });

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
};

export const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    // o nome original do cliente nunca e usado: evita path traversal e sobrescrita
    filename: (_req, file, cb) => cb(null, `${randomUUID()}${EXTENSIONS[file.mimetype]}`),
  }),
  fileFilter: (_req, file, cb) => {
    if (file.mimetype in EXTENSIONS) {
      cb(null, true);
      return;
    }
    cb(new UnprocessableEntityError("A foto deve ser uma imagem JPEG ou PNG."));
  },
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
});

const SIGNATURES = [
  Buffer.from([0xff, 0xd8, 0xff]),
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
];

async function readHeader(path: string) {
  const file = await open(path, "r");
  try {
    const buffer = Buffer.alloc(8);
    const { bytesRead } = await file.read(buffer, 0, 8, 0);
    return buffer.subarray(0, bytesRead);
  } finally {
    await file.close();
  }
}

// o mimetype vem do cliente; aqui conferimos o conteudo real do arquivo
export const verifyImageContent: RequestHandler = async (req, _res, next) => {
  if (!req.file) {
    next();
    return;
  }

  const header = await readHeader(req.file.path);
  const isImage = SIGNATURES.some((signature) => header.subarray(0, signature.length).equals(signature));

  if (!isImage) {
    await unlink(req.file.path).catch(() => undefined);
    throw new UnprocessableEntityError("O conteudo do arquivo nao e uma imagem JPEG ou PNG valida.");
  }

  next();
};
