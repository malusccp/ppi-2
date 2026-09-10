/**
 * ============================================================
 * TODO 12 (Encontro 2) -- Configuracao do multer
 * ============================================================
 * multer.diskStorage: destino "uploads/", nome de arquivo GERADO
 * pelo servidor (nunca o nome original do cliente -- e o que
 * previne path traversal).
 *
 * fileFilter: so aceitar image/jpeg e image/png.
 * limits.fileSize: 2 * 1024 * 1024 (2MB).
 *
 * export const uploadPhoto = multer({ storage, limits, fileFilter });
 * ============================================================
 */

import multer  from "multer"
import path from "node:path";
import crypto from "node:crypto";

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
    
    cb(null, "uploads")

    },
    filename: (req, file, cb) => {
    const ext = path.extname(file.originalname)
    const uniqueName = `${crypto.randomUUID()}${ext}`
    cb(null, uniqueName);

    }
})

const limits = {
  fileSize: 2 * 1024 * 1024,
};


export const uploadPhoto = multer({storage: storage, limits: limits, fileFilter: (req, file, cb) => { 
    if (file.mimetype === "image/png" || file.mimetype === "image/jpeg" ){
        cb(null, true);
        return
    }

    cb(null, false);

},
})