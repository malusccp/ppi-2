import express from "express";
import { errorHandler } from "./middlewares/errorHandler";
import { UPLOAD_DIR } from "./middlewares/upload";
import { patientsRouter } from "./routes/patients.routes";

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static("public"));
app.use("/uploads", express.static(UPLOAD_DIR));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/patients", patientsRouter);

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Mini-Prontuario no ar em http://localhost:${PORT}`);
});
