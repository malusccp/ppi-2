/**
 * ============================================================
 * Painel de Medicacao - Servidor HTTP
 * ============================================================
 * Isto e um "Hello World": so a rota de saude e o servidor
 * estatico. As quatro rotas da atividade (listar, criar, obter
 * um, remover) ainda nao existem — sao o que voce vai construir.
 */
import express from "express";
import { db } from "./database";

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static("public"));

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok" });
});


type MedicationRow = {
  id: number;
  patient_name: string;
  medication_name: string;
  dosage: string;
  route: string;
  scheduled_at: string;
  notes: string | null;
}

function toMedicationJson(row: MedicationRow){
  return {
    id: row.id,
    patientName: row.patient_name,
    medicationName: row.medication_name,
    dosage: row.dosage,
    route: row.route,
    scheduledAt: row.scheduled_at,
    notes: row.notes
  };
}

function isEmpty(value: string | undefined): boolean {
  return !value || value.trim() === '';
}

function validateMedicationInput(input: any) {
  if (isEmpty(input.patientName)) {
    return "Nome do paciente é obrigatório";
  }

  if (isEmpty(input.medicationName)) {
    return "Nome do medicamento é obrigatório";
  }

  if (isEmpty(input.dosage)) {
    return "Dosagem é obrigatória";
  }

  if (isEmpty(input.route)) {
    return "Via de administração é obrigatória";
  }

  if (isEmpty(input.scheduledAt)) {
    return "Data/hora agendada é obrigatória";
  }

  if (isNaN(new Date(input.scheduledAt).getTime())) {
    return "Data/hora agendada inválida";
  }

  return null;
}

app.get('/api/medications', (_request, response) => {

  const linha = db.prepare(`SELECT id, 
    patient_name,
     medication_name, 
     dosage, route, 
     scheduled_at, notes 
     FROM medication_orders
      order by scheduled_at ASC `).all() as MedicationRow[];

  response.status(200).json(linha.map(toMedicationJson));

});


app.post('/api/medications', (_request, response) => {
    const problem = validateMedicationInput(_request.body);
    if (problem) {
    response.status(400).json({ error: problem });
    return;
    }
    const { patientName, medicationName, dosage, route,
    scheduledAt, notes } = _request.body;
    const result = db.prepare(
    `INSERT INTO medication_orders
    (patient_name, medication_name, dosage, route,
    scheduled_at, notes)
    VALUES (?, ?, ?, ?, ?, ?)`
    ).run(patientName, medicationName, dosage, route,
    scheduledAt, notes ?? null);

    const novoRegistro = db.prepare(`
    SELECT id, patient_name, medication_name, dosage,
    route, scheduled_at, notes
    FROM medication_orders
    WHERE id = ?  `).get(result.lastInsertRowid) as MedicationRow

  response.status(201).json(toMedicationJson(novoRegistro))


})

app.get('/api/medications/:id', (_request, response) => {
  const row = db
  .prepare(`SELECT patient_name, medication_name,
     dosage, route, scheduled_at, notes FROM medication_orders
      WHERE id = ? `).get(_request.params.id) as MedicationRow;
  
  if (!row) {
    response.status(404).json({error: 'Prescrição não encontrada'})
    return;
  }

  response.status(200).json(toMedicationJson(row));


})


app.delete('/api/medications/:id', (_request, response) => {

  const existing = db
  .prepare(`SELECT id from medication_orders
  WHERE id = ? `).get(_request.params.id)

  if (!existing) {
    response.status(404).json({error:'Prescrição não encontrada'});
    return;
  }

  db.prepare(`DELETE FROM medication_orders WHERE id = ?`).run(_request.params.id)

  response.status(204).send()

})



// ============================================================
// PASSO 5 — DELETE /api/medications/:id
//   db.prepare("DELETE FROM medication_orders WHERE id = ?").run(id)
//   responda 204, sem corpo
// ============================================================

app.listen(PORT, () => {
  console.log(`Painel de Medicacao no ar em http://localhost:${PORT}`);
});
