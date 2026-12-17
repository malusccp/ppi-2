# IA.md: registro de uso de IA (Atividade C, Tópico 3)

Rota usada: **agente** (Claude Code, modelo Claude Opus 5.5), dentro do
repositório. As saídas abaixo são trechos das execuções reais. A saída
completa de cada uma está em `docs/evidencias/`.

> ⚠ **Para a dupla revisar antes de entregar:** os campos "O que EU decidi"
> estão marcados com `[A PREENCHER]`. A atividade exige que essa parte seja
> de vocês: o agente listou embaixo as decisões que tomou durante a sessão
> para vocês confirmarem, corrigirem ou recusarem, mas o veredito não pode
> ser dele.

---

## Tarefa: camada Repository + violações plantadas (ARQ-1..5) · Trilha: ARQ · Rota: agente
- **Ferramenta/modelo:** Claude Code · Claude Opus 5.5
- **Tarefa (4 campos):**
  - *Goal:* tirar todo o SQL dos services, criando port (interface) e adapter SQLite para Patient, Encounter e MedicationRequest, e corrigir as 2 violações que o `npm run arch` acusa.
  - *Context:* projeto-base `base-mini-prontuario-t3`; regras em AGENTS.md e INVARIANTES.md.
  - *Constraints:* `tests/api.smoke.test.ts` intocável; sem lib nova; `.dependency-cruiser.cjs` só muda no ARQ-6; services sem express.
  - *Done when:* `npm run gate` verde e `import ... "../database"` só em `src/repositories/`.
- **Plano editado?** [A PREENCHER: a sessão não passou por Plan Mode formal. Digam se leram o plano/diff antes de aceitar e o que mudariam.]
- **Evidência de pronto:**
  - Ponto de partida (`docs/evidencias/00-arch-inicial.txt`):
    ```

> mini-prontuario-t3@3.0.0 arch
> depcruise src --config .dependency-cruiser.cjs


  [31merror[39m services-nao-conhecem-a-web: [1msrc/services/medications.service.ts[22m → [1mnode_modules/express/index.js[22m
  [31merror[39m controllers-nao-tocam-o-banco: [1msrc/controllers/encounters.controller.ts[22m → [1msrc/database.ts[22m
[31m
x 2 dependency violations (2 errors, 0 warnings). 28 modules, 57 dependencies cruised.
[39m
    ```
  - Fim da ARQ (`docs/evidencias/02-gate-fim-arq.txt`):
    ```
▶ 1/4 Tipos (tsc --noEmit)
✔ tipos ok
▶ 2/4 Arquitetura (dependency-cruiser)
✔ no dependency violations found (32 modules, 60 dependencies cruised)
✔ regras de dependência respeitadas
▶ 3/4 Testes de API (node:test, servidor real em porta efêmera)
# tests 17
# pass 10
# fail 0
# skipped 7
✔ testes verdes
▶ 4/4 Segredos no repositório (gitleaks)
⚠ gitleaks não instalado — checagem pulada (instale: https://github.com/gitleaks/gitleaks)
  Regra da casa: checagem pulada NÃO conta como verde em entrega final.
GATE VERDE ✔ — pronto para PR (cole ESTA saída como evidência)
    ```
- **Revisão adversarial:** ver a tarefa "Revisão adversarial" no fim deste arquivo. A camada Repository entrou no escopo dela.
- **O que EU decidi:** [A PREENCHER]
  - *Decisões que o agente tomou, para vocês validarem:* ARQ-4 (`encounters.controller.ts` importava `db` para checar se o paciente existia). A checagem foi para o service, que já tinha `getPatientById`. ARQ-5 (`medications.service.ts` importava `Request` do express): o service passou a receber `encounterId: number`. O repository devolve o tipo da API (camelCase e `active: boolean`), e a tradução fica no adapter.

## Tarefa: promover a régua (ARQ-6) · Trilha: ARQ · Rota: agente
- **Ferramenta/modelo:** Claude Code · Claude Opus 5.5
- **Tarefa (4 campos):**
  - *Goal:* regra "só repositories importam o driver" no `.dependency-cruiser.cjs`.
  - *Context:* a camada Repository já existe (tarefa anterior).
  - *Constraints:* adicionar UMA regra; não afrouxar nenhuma das existentes.
  - *Done when:* a regra dispara num service de teste que importa `../database`, e o gate continua verde no projeto real.
- **Plano editado?** [A PREENCHER]
- **Evidência de pronto:** a regra disparando numa cópia descartável do projeto com `src/services/probe.service.ts` importando o banco (`docs/evidencias/01-arq6-regra-dispara.txt`):
  ```
  error so-repositories-importam-o-driver: src/services/probe.service.ts → src/database.ts
x 1 dependency violations (1 errors, 0 warnings). 33 modules, 61 dependencies cruised.
  ```
  No projeto real, o gate ficou verde (trecho acima, `02-gate-fim-arq.txt`).
- **Tarefa que deu errado (registro):** a primeira versão da regra também acusou `src/database.ts → better-sqlite3`, porque o próprio embrulho do driver ficou fora de `repositories/`. O gate ficou vermelho. A correção foi excluir só `database.ts` do `from`, com um comentário explicando o motivo. A regra não foi afrouxada para os services.
- **O que EU decidi:** [A PREENCHER: por exemplo, se a exceção para `database.ts` é aceitável ou se preferem mover o arquivo para `repositories/`.]

## Tarefa: Prisma atrás da interface (ORM-1..5) · Trilha: ORM · Rota: agente
- **Ferramenta/modelo:** Claude Code · Claude Opus 5.5
- **Tarefa (4 campos):**
  - *Goal:* trocar better-sqlite3 por Prisma sem que nenhum service perceba.
  - *Context:* `prisma/LEIA-ME.md` (init → db pull → @map/@@map → repositories Prisma → baseline).
  - *Constraints:* smoke test intocável; interfaces dos repositories iguais; a partir da baseline, esquema só por migration (OP-1).
  - *Done when:* gate verde e `git diff` vazio em `src/services`, `src/controllers` e `tests/` em relação ao fim da ARQ.
- **Plano editado?** [A PREENCHER]
- **Evidência de pronto:**
  - Baseline (`docs/evidencias/04-baseline-migrations.txt`):
    ```
Environment variables loaded from .env
Prisma schema loaded from prisma\schema.prisma
Datasource "db": SQLite database "prontuario.db" at "file:../database/prontuario.db"
Migration 0_init marked as applied.
Environment variables loaded from .env
Prisma schema loaded from prisma\schema.prisma
Datasource "db": SQLite database "prontuario.db" at "file:../database/prontuario.db"
1 migration found in prisma/migrations
Database schema is up to date!
    ```
  - Gate (`docs/evidencias/05-gate-fim-orm.txt`):
    ```
▶ 1/4 Tipos (tsc --noEmit)
✔ tipos ok
▶ 2/4 Arquitetura (dependency-cruiser)
✔ no dependency violations found (33 modules, 60 dependencies cruised)
✔ regras de dependência respeitadas
▶ 3/4 Testes de API (node:test, servidor real em porta efêmera)
# tests 17
# pass 10
# fail 0
# skipped 7
✔ testes verdes
▶ 4/4 Segredos no repositório (gitleaks)
⚠ gitleaks não instalado — checagem pulada (instale: https://github.com/gitleaks/gitleaks)
  Regra da casa: checagem pulada NÃO conta como verde em entrega final.
GATE VERDE ✔ — pronto para PR (cole ESTA saída como evidência)
    ```
  - Services, controllers e testes sem nenhuma mudança na troca de driver:
    ```
    $ git diff --stat 5476005 9342a3e -- src/services src/controllers tests
    (saída vazia)
    ```
- **Tarefa que deu errado (registro):**
  - `npx prisma init` recusou rodar porque a pasta `prisma/` já existia (por causa do LEIA-ME). O `schema.prisma` foi escrito à mão com o mesmo cabeçalho que o init geraria.
  - O `DATABASE_URL` do `.env.example` (`file:./database/...`) apontava para o lugar errado, porque o Prisma resolve o caminho a partir de `prisma/`. Foi corrigido para `file:../database/prontuario.db`.
- **O que EU decidi:** [A PREENCHER]
  - *Decisões do agente, para vocês validarem:*
    - `active` continua `Int` no banco; a conversão para boolean fica no adapter.
    - Os adapters SQLite, `src/database.ts` e a dependência better-sqlite3 foram removidos depois da troca.
    - `db:reset` virou `prisma migrate reset --force`, e o seed (`scripts/seed.ts`) reaproveita `database/seed.sql`.

## Tarefa: identidade (AUTH-1..5) · Trilha: AUTH · Rota: agente
- **Ferramenta/modelo:** Claude Code · Claude Opus 5.5
- **Tarefa (4 campos):**
  - *Goal:* 401/403, tabela `users` por migration, register/login/me com argon2 + JWT, `requireAuth`.
  - *Context:* TODOs AUTH-1..5; frontend espera `{ token }` no login e `{ name, role }` no `/me`.
  - *Constraints:* segredo só no `.env`; hash nunca sai na resposta; payload do JWT sem dado sensível; `public/` intocado.
  - *Done when:* os testes de ataque acordam (sem SKIP) e ATAQUES 1, 2, 4 e 5 ficam verdes.
- **Plano editado?** [A PREENCHER]
- **Evidência de pronto:** gate do marco AUTH-5 (`docs/evidencias/06-gate-auth5.txt`). Está **vermelho de propósito**, porque os ataques 3 e 6 dependem da matriz, que só entra no marco seguinte:
  ```
▶ 1/4 Tipos (tsc --noEmit)
✔ tipos ok
▶ 2/4 Arquitetura (dependency-cruiser)
✔ no dependency violations found (38 modules, 81 dependencies cruised)
✔ regras de dependência respeitadas
▶ 3/4 Testes de API (node:test, servidor real em porta efêmera)
not ok 14 - ATAQUE 3 — papel errado: recepcao tenta prescrever -> 403 (invariante N2)
not ok 17 - ATAQUE 6 — regra de domínio: profissional B não prescreve no atendimento do profissional A
# tests 17
# pass 15
# fail 2
# skipped 0
✘ testes falharam
▶ 4/4 Segredos no repositório (gitleaks)
⚠ gitleaks não instalado — checagem pulada (instale: https://github.com/gitleaks/gitleaks)
  Regra da casa: checagem pulada NÃO conta como verde em entrega final.
GATE VERMELHO ✘ — 1 checagem(ns) falhando. Não entregue assim.
  ```
  Checagem manual (`docs/evidencias/07-auth-manual.txt`): senha curta no login dá 401 (não 400), o payload do token só tem `id`, `name`, `role`, `iat` e `exp`, e um token expirado dá 401:
  ```
== register (A1)
{"id":13,"name":"Dra. Teste","email":"exp.9142@teste.local","role":"profissional"} [201]
== login senha curta (AUTH-4: 401, nao 400)
{"error":{"message":"Credenciais inválidas.","statusCode":401,"details":null}} [401]
== login email inexistente
{"error":{"message":"Credenciais inválidas.","statusCode":401,"details":null}} [401]
== /me com token
{"id":13,"name":"Dra. Teste","email":"exp.9142@teste.local","role":"profissional"} [200]
== payload do token (legivel, sem segredo)
{"id":13,"name":"Dra. Teste","role":"profissional","iat":1797476087,"exp":1797476090}
== mesmo token apos expirar (JWT_EXPIRES_IN=3s)
{"error":{"message":"Token inválido ou expirado.","statusCode":401,"details":null}} [401]
  ```
- **Tarefa que deu errado (registro):** com o login pronto, os 7 ataques continuavam em SKIP. A causa estava no próprio `tests/auth.attacks.test.ts`: o `skip` era passado como opção do `test()`, que é avaliada quando o teste é registrado, antes de o `before()` rodar o probe. Então `authPronta` era sempre `false`. O wrapper passou a decidir o skip dentro do teste (`t.skip()`). **É uma alteração num arquivo de teste fornecido**: os asserts não mudaram e o motivo está comentado no arquivo. [A PREENCHER: confirmem com o professor se essa correção é aceita.]
- **O que EU decidi:** [A PREENCHER]
  - *Decisões do agente, para vocês validarem:*
    - No login, quando o e-mail não existe, o `argon2.verify` roda contra um hash fictício, para o tempo de resposta não denunciar quais e-mails estão cadastrados.
    - A mensagem de falha é sempre "Credenciais inválidas.".
    - `jwt.verify` está travado em `HS256`.
    - O tipo `AuthenticatedUser` mora em `auth.service.ts`, porque o service não pode importar o middleware nem só para pegar o tipo; o depcruise acusaria.

## Tarefa: matriz de permissões (AUTH-6/7/8, parte não guiada) · Trilha: AUTH · Rota: agente
- **Ferramenta/modelo:** Claude Code · Claude Opus 5.5
- **Tarefa (4 campos):**
  - *Goal:* aplicar a matriz do README e a regra "só prescreve quem registrou o atendimento".
  - *Context:* contratos = matriz + `auth.attacks.test.ts` + seção AUTH do `requests.http`.
  - *Constraints:* papel no middleware e regra de domínio no service; recepção continua criando paciente (ATAQUE 4); `professional_id` por migration.
  - *Done when:* 7/7 ataques verdes com 0 SKIP, gate verde, a tela de login acende e o crachá mostra o papel.
- **Plano editado?** [A PREENCHER]
- **Evidência de pronto:** `docs/evidencias/08-gate-matriz.txt`:
  ```
▶ 1/4 Tipos (tsc --noEmit)
✔ tipos ok
▶ 2/4 Arquitetura (dependency-cruiser)
✔ no dependency violations found (38 modules, 84 dependencies cruised)
✔ regras de dependência respeitadas
▶ 3/4 Testes de API (node:test, servidor real em porta efêmera)
# tests 17
# pass 17
# fail 0
# skipped 0
✔ testes verdes
▶ 4/4 Segredos no repositório (gitleaks)
⚠ gitleaks não instalado — checagem pulada (instale: https://github.com/gitleaks/gitleaks)
  Regra da casa: checagem pulada NÃO conta como verde em entrega final.
GATE VERDE ✔ — pronto para PR (cole ESTA saída como evidência)
  ```
  No navegador, sem nenhuma mudança em `public/`: a tela de login apareceu sozinha e, depois do login, o crachá mostrou "Profissional de saúde".
- **Mudança no smoke test (permitida só na AUTH):** com as rotas protegidas, os testes passaram a registrar e logar um profissional e a anexar o `Bearer` em toda chamada. No teste de prescrição, ele cria o próprio atendimento antes de prescrever, porque o atendimento 1 do seed não tem autor e daria 403 pela matriz. Nenhum `assert` de status foi relaxado.
- **O que EU decidi:** [A PREENCHER: principalmente onde mora a regra da última linha da matriz e por quê. Essa é a pergunta central da atividade.]
  - *O que o agente fez:*
    - `requireRole(...)` nas rotas (403).
    - `createEncounter` grava `professionalId = user.id`.
    - `createMedication` busca o atendimento (404 primeiro) e só depois compara o autor (403).
    - O papel também é conferido no service, para a regra valer em qualquer porta que chame esse service.

## Tarefa: revisão adversarial (ARQ + ORM + AUTH) · Rota: agente
- **Ferramenta/modelo:** `/code-review` (Claude Code), nível high, sobre o intervalo `e97745b..HEAD`, que cobre as três trilhas.
- **Observação honesta:** foi **uma** revisão cobrindo as três trilhas, e não uma por trilha. [A PREENCHER: se o professor exigir uma por trilha, rodem mais duas e registrem aqui.]
- **Triagem: 10 achados, 5 aceitos (50%) e 5 recusados.**

| # | Achado | Veredito | Motivo |
|---|---|---|---|
| 1 | `/register` é público e aceita `role: "admin"` no corpo | **Recusado** | O contrato do professor (README, frontend e testes de ataque) usa o register aberto para criar os papéis. Fechar o register mudaria o contrato de auth, e o AGENTS.md exige aprovação humana para isso. O risco fica documentado no README. |
| 2 | id maior que o Int de 32 bits dava 500 em vez de 404 | **Aceito** | Regressão real da troca para o Prisma (o SQLite devolvia 404). `isValidId` agora confere o intervalo. |
| 3 | Corrida em check-then-create (CNS/e-mail) dava 500 em vez de 409 | **Aceito** | O better-sqlite3 era síncrono e o Prisma não é, então duas requisições podem passar juntas pela checagem. O P2002 agora vira 409. Testado com 3 POSTs simultâneos: resultado `409,201,409`. |
| 4 | Sem `JWT_SECRET`, o servidor subia e respondia 500 em toda rota | **Aceito** | Agora o servidor nem sobe sem segredo. |
| 5 | `JWT_EXPIRES_IN=900` sem unidade vira milissegundos | **Aceito (documentado)** | Ficou um aviso no `.env.example`. |
| 6 | O papel fica "congelado" no token até expirar | **Recusado** | É o trade-off do JWT stateless, e a expiração de 15 min limita o estrago. Revogar de verdade é o caminho A do N3 (refresh token). |
| 7 | Atendimentos do seed (sem autor) não aceitam prescrição | **Recusado (correto)** | É exatamente o que a matriz pede ("só no atendimento que registrou"). Atendimento sem autor não tem quem possa prescrever. |
| 8 | Esquema `Bearer` sensível a maiúsculas | **Aceito** | A RFC 6750 trata o esquema sem diferenciar maiúsculas. Testado: `bearer <token>` agora dá 200. |
| 9 | O seed divide o SQL em `;` mesmo dentro de strings | **Recusado** | Nenhum literal do seed tem `;`. Escrever um parser de SQL seria abstração sem uso (AGENTS.md: "não criar camadas/abstrações fora das trilhas"). |
| 10 | Migrations e auth aplicadas sem aprovação humana registrada | **Pendente com a dupla** | [A PREENCHER: confirmem aqui que aprovaram as migrations `create_users` e `add_encounter_professional`.] |

- **Evidência das correções** (`docs/evidencias/09-revisao-correcoes.txt`):
  ```
register simultaneo: 409,201,409
scheme minusculo /me: 200
id gigante: 404
paciente simultaneo: 409,201,409
== boot sem JWT_SECRET
    throw new Error("JWT_SECRET não definido no .env (copie de .env.example).");
  ```
- **Gate depois das correções** (`docs/evidencias/10-gate-pos-revisao.txt`):
  ```
▶ 1/4 Tipos (tsc --noEmit)
✔ tipos ok
▶ 2/4 Arquitetura (dependency-cruiser)
✔ no dependency violations found (38 modules, 86 dependencies cruised)
✔ regras de dependência respeitadas
▶ 3/4 Testes de API (node:test, servidor real em porta efêmera)
# tests 17
# pass 17
# fail 0
# skipped 0
✔ testes verdes
▶ 4/4 Segredos no repositório (gitleaks)
⚠ gitleaks não instalado — checagem pulada (instale: https://github.com/gitleaks/gitleaks)
  Regra da casa: checagem pulada NÃO conta como verde em entrega final.
GATE VERDE ✔ — pronto para PR (cole ESTA saída como evidência)
  ```
- **O que EU decidi:** [A PREENCHER: revejam cada veredito da tabela. A recusa justificada exigida pela atividade é de vocês.]

## Tarefa: rascunho da autoavaliação do README · Rota: agente
- **Ferramenta/modelo:** Claude Code · Claude Opus 5.5
- **Tarefa:** "preenche a autoavaliação pra mim", baseada no que aconteceu de fato nas trilhas (decisões, triagem da revisão, erros registrados acima).
- **Evidência de pronto:** texto em `README.md`, seção "Autoavaliação". Os fatos citados estão nas tarefas e na tabela de triagem deste arquivo.
- **O que EU decidi:** [A PREENCHER: a dupla revisou o rascunho e ajustou o quê?]

