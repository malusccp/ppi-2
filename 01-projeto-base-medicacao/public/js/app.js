/**
 * ============================================================
 * ORQUESTRAÇÃO
 * ------------------------------------------------------------
 * evento -> ação -> estado -> render -> tela. Sempre nesse sentido.
 * ============================================================
 */
import {} from "./api.js";
import { subscribe, getState, setMedications, setError, addMedication, setDetailError, selectMedication, setMedicationDetail, clearSelection, removeMedicationFromState } from "./state.js";
import { renderCounter, renderLoading, renderError, renderMedicationList, renderDetail } from "./render.js";
import { createMedication, listMedications, getMedication, removeMedication } from "./api.js";


const medicationListElement = document.querySelector("#medication-list");
const resultCounterElement = document.querySelector("#result-counter");
const detailPanelElement = document.querySelector("#detail-panel");

const patientNameInput = document.querySelector("#patient-name-input");
const medicationNameInput = document.querySelector("#medication-name-input");
const dosageInput = document.querySelector("#dosage-input");
const routeInput = document.querySelector("#route-input");
const scheduledAtInput = document.querySelector("#scheduled-at-input");
const notesInput = document.querySelector("#notes-input");
const saveButton = document.querySelector("#save-button");
const formFeedbackElement = document.querySelector("#form-feedback");

/** A única função que desenha a tela inteira. */
function renderApp(state) {
  if (state.errorMessage) {
    renderError(state.errorMessage, medicationListElement);
    resultCounterElement.textContent = "";
    return;
  }
  if (state.isLoading) {
    renderLoading(medicationListElement);
    resultCounterElement.textContent = "";
    return;
  }
  renderMedicationList(state.medications, medicationListElement)
  renderDetail(state, detailPanelElement)

  // PASSO 2: chame renderMedicationList aqui
  // PASSO 4: chame renderDetail(state, detailPanelElement) aqui

  renderCounter(state.medications.length, resultCounterElement);
}

subscribe(renderApp);




// ============================================================
// PASSO 2 — carga inicial
  async function start() {
    renderApp(getState());
    try {
      const medications = await listMedications();
      setMedications(medications);
    } catch (error) {
      setError(error.message);
    }
  }
  start();

    saveButton.addEventListener('click', async () => {
    saveButton.disabled = true;
    try {

    const created = await createMedication({
    patientName: patientNameInput.value,
    medicationName: medicationNameInput.value,
    dosage: dosageInput.value,
    route: routeInput.value,
    scheduledAt: scheduledAtInput.value,
    notes: notesInput.value,
    });

    addMedication(created); 
    } catch (error) {
    setFormFeedback(error.message, 'error');
    } finally {
    saveButton.disabled = false;
    }
    });


// ============================================================


// ============================================================
// PASSO 3 — clique em "Cadastrar prescrição"
//   ler os inputs, chamar createMedication(), addMedication(),
//   limpar o formulário, mostrar feedback de sucesso/erro
// ============================================================

async function openDetail(id) {

  selectMedication(id);

  try{
    const detail = await getMedication(id);

    setMedicationDetail(detail);             
  } catch (error) {
    setDetailError(error.message)
  }

  
}


medicationListElement.addEventListener('click', (event) => {
  const card = event.target.closest('[data-medication-id]')
  if (card) openDetail(Number(card.dataset.medicationId))

})

detailPanelElement.addEventListener('click', (event) => {
  if (event.target.closest('#close-detail-button')) {
    clearSelection();
  }
});

detailPanelElement.addEventListener('click', async (event) => {
  if (event.target.id === 'remove-button') {
    const state = getState();
    try {
      await removeMedication(state.selectedId);
      removeMedicationFromState(state.selectedId);
    } catch (error) {
      setDetailError(error.message)
    }
  }
})


