/**
 * Mostra um erro da API no elemento indicado.
 * Contrato: { error: { message, statusCode, details } }
 */
export function renderApiError(body, container) {
  const { message, details } = body?.error ?? {};
  const items = details && typeof details === "object" ? Object.values(details) : [];

  container.className = "patient-form__feedback patient-form__feedback--error";
  container.replaceChildren(message ?? "Não foi possível concluir a operação.");

  if (items.length > 0) {
    const list = document.createElement("ul");
    list.className = "patient-form__errors";
    for (const item of items) {
      const li = document.createElement("li");
      li.textContent = String(item);
      list.append(li);
    }
    container.append(list);
  }
}
