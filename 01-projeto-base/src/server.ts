/**
 * ============================================================
 * Mini-Prontuario - Servidor HTTP
 * ============================================================
 * Esta semana o servidor e PROPOSITALMENTE simples:
 * um unico arquivo, sem camadas, sem arquitetura.
 * O objetivo e enxergar o HTTP acontecendo.
 *
 * A separacao em camadas chega na Semana 03. Ate la, o que
 * queremos e que voce saiba exatamente o que cada linha faz.
 */
import express from "express";
import { db } from "./database";

const app = express();
const PORT = 3000;

// ------------------------------------------------------------
// MIDDLEWARES - executam ANTES das rotas, em ordem
// ------------------------------------------------------------

// Le o corpo da requisicao quando o Content-Type e application/json
// e coloca o resultado em req.body.
// SEM ESTA LINHA, req.body vem `undefined`. Erro numero 1 da turma.
app.use(express.json());

// Serve os arquivos de public/ como conteudo estatico.
// Por isso o frontend e a API vivem na MESMA origem (localhost:3000)
// e nao precisamos falar de CORS ainda.
app.use(express.static("public"));

// ------------------------------------------------------------
// ROTAS
// ------------------------------------------------------------

/** Rota de saude: serve para saber se o servidor esta de pe. */
app.get("/api/health", (_request, response) => {
  response.json({ status: "ok" });
});




// ============================================================
// TODO 1 (Encontro 2, Pratica 1)
// GET /api/patients  ->  200 com um ARRAY de pacientes.
// Comece devolvendo um array fixo, escrito na mao. Sem banco ainda.
// ============================================================

// ============================================================
// TODO 2 (Encontro 2, Pratica 2)
// POST /api/patients
//   - leia req.body
//   - valide: name obrigatorio (texto nao vazio)
//              birthDate obrigatorio no formato AAAA-MM-DD
//              nationalId obrigatorio
//   - se invalido:  400  { "error": "mensagem util" }
//   - se valido:    201  com o paciente criado
// ============================================================

// ============================================================
// TODO 3 (Encontro 2, Pratica 3)
// Troque o array em memoria pelo banco:
//   import { db } from "./database";
//   const rows = db.prepare("SELECT ... FROM patients ORDER BY name").all();
// E crie GET /api/patients/:id devolvendo 404 quando nao existir.
// ============================================================

app.get('/api/patients/:id/encounters', (req, res) => {

  const patientId = req.params.id;

  const searchPatient = db.prepare(`SELECT id FROM patients WHERE id = ?`);
  const patient = searchPatient.get(patientId);

  if(!patient) {
    return res.status(404).json({ error: 'Erro: Não foi possível localizar o paciente :(' });
  }

  const searchEncounter = db.prepare(`
    SELECT id,
    patient_id,
    started_at,
    chief_complaint,
    notes FROM encounters
    WHERE patient_id = ?
    ORDER BY started_at ASC`)

  const encounters = searchEncounter.all(patientId)
  
  return res.status(200).json(encounters);

})

app.post('/api/patients/:id/encounters', (req, res) => {

  const patientId = req.params.id;
  const { chiefComplaint, startedAt, notes } = req.body;

  const searchPatient = db.prepare(`SELECT id FROM patients WHERE id = ?`);
  const patient = searchPatient.get(patientId);

    if(!patient) {
    return res.status(404).json({ error: 'Erro: Não foi possível localizar o paciente :(' });
  }

    if(!chiefComplaint || chiefComplaint.trim() === ''){
    return res.status(400).json({error: 'Erro: chiefComplaint não pode ser vazio ou possuir espaços'})
    }

    const regex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

    if (!startedAt || !regex.test(startedAt)) {
    return res.status(400).json({ error: 'Erro: A data deve estar no formato exato AAAA-MM-DDTHH:MM' });
  }

    const insert = db.prepare(`
    INSERT INTO encounters (patient_id, started_at, chief_complaint, notes) 
    VALUES (?, ?, ?, ?)
  `);

    const info = insert.run(patientId, startedAt, chiefComplaint, notes);
    
    return res.status(201).json({
    id: info.lastInsertRowid,
    patientId: patientId,
    startedAt: startedAt,
    chiefComplaint: chiefComplaint,
    notes: notes
  });



})

// ------------------------------------------------------------
app.listen(PORT, () => {
  console.log(`Mini-Prontuario no ar em http://localhost:${PORT}`);
});
