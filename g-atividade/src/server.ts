/** Liga a máquina. Só isso — a montagem inteira mora em app.ts. */
import { app } from "./app";
import { getJwtSecret } from "./services/auth.service";

// Sem segredo não há login possível: melhor recusar a subida do que responder 500 em toda rota.
getJwtSecret();

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Mini-Prontuário T3 no ar em http://localhost:${PORT}`);
});
