# Mini-Prontuário T3

Projeto-fio do **Tópico 3 — Arquiteturas em Camadas, ORM e Autenticação**
(TEC.1052 · Programação para Internet II · ADS/IFPI).

Ele chega **funcionando de ponta a ponta** no estado em que o Tópico 2
terminou — camadas Route/Controller/Service, hierarquia de erros,
validação Zod, upload de foto — e já **evoluído** com o recurso de
prescrições (MedicationRequest). O Tópico 3 o transforma três vezes:

| Trilha | O que muda | O que NÃO pode mudar |
|---|---|---|
| **ARQ** | Nasce a camada Repository (ports & adapters); as 2 violações plantadas da Regra da Dependência são corrigidas | O comportamento da API (os testes são a prova) |
| **ORM** | better-sqlite3 sai, Prisma entra — atrás da mesma interface | A interface dos repositories e o comportamento |
| **AUTH** | Identidade (argon2 + JWT), papéis e a matriz de permissões | Tudo que já passava continua passando — e os ataques passam a falhar |

## Suba em 3 comandos

```bash
npm install
cp .env.example .env # e troque o JWT_SECRET (o comando para gerar está no arquivo)
npm run db:reset     # aplica as migrations do Prisma e roda o seed
npm run dev          # http://localhost:3000
```

Sem `JWT_SECRET` no `.env` o servidor se recusa a subir. Para entrar na
interface, crie um usuário com o `A1` do `requests.http` (`POST /api/auth/register`).

A interface completa está em `http://localhost:3000` (ela é **fora do
escopo** de todas as tarefas — mas leia o código dela: é a revisão viva
do Tópico 1). Os testes manuais de API estão em `requests.http`.

## Os comandos que importam

| Comando | O que faz |
|---|---|
| `npm run dev` | Sobe o servidor com recarga automática |
| `npm run db:reset` | `prisma migrate reset`: recria o banco pelas migrations e roda o seed |
| `npm run check` | Tipos (`tsc --noEmit`) |
| `npm run arch` | Regras de arquitetura (dependency-cruiser) |
| `npm run test` | Testes de API (servidor real, porta efêmera) |
| `npm run gate` | **Tudo acima, na ordem. É o "Done when" de qualquer tarefa.** |

> **O gate chega com UMA luz vermelha — de propósito.**
> `npm run arch` acusa **2 violações plantadas** da Regra da
> Dependência. Encontrá-las é exercício do Encontro 1; corrigi-las é
> parte da trilha ARQ. Todas as outras checagens chegam verdes — e o
> seu trabalho é **mantê-las verdes** enquanto o vermelho vira verde.

## O mapa do território

```
mini-prontuario-t3/
├── AGENTS.md                ← regras do projeto (humanos E agentes leem)
├── CLAUDE.md                ← 2 linhas: aponta para AGENTS + INVARIANTES
├── INVARIANTES.md           ← o que nunca pode quebrar (com enforcement)
├── gate.sh                  ← o portão: tipos + arquitetura + testes + segredos
├── .dependency-cruiser.cjs  ← as regras de camada, executáveis
├── requests.http            ← testes manuais (inclui os ATAQUES da trilha AUTH)
├── database/                ← schema.sql (histórico) + seed.sql (usado pelo seed do Prisma)
├── prisma/                  ← schema.prisma + migrations/ (0_init é a baseline)
├── scripts/seed.ts          ← seed chamado pelo `prisma migrate reset`
├── IA.md                    ← registro de uso de IA (template da Seção 6)
├── docs/
│   ├── evidencias/          ← saídas reais do gate/testes de cada marco
│   ├── code_review.md       ← roteiro da revisão adversarial
│   └── adr/0000-template.md ← modelo de ADR (nível 3 da atividade)
├── src/
│   ├── app.ts               ← montagem (testável) · server.ts só liga
│   ├── routes/              ← só roteiam        ┐
│   ├── controllers/         ← só traduzem HTTP  │ A Regra da
│   ├── services/            ← decidem           │ Dependência
│   ├── repositories/        ← ports + adapters   ┘ aponta p/ dentro
│   │   ├── index.ts         ← único ponto que escolhe a implementação
│   │   └── prisma.ts        ← PrismaClient (o único "driver" do projeto)
│   └── errors/ · middlewares/ · validation/
├── tests/
│   ├── api.smoke.test.ts    ← a definição executável de "sem quebrar"
│   └── auth.attacks.test.ts ← dormem até a trilha AUTH nascer
└── public/                  ← frontend pronto (fora do escopo das tarefas)
```

## As trilhas de TODOs

Cada `TODO` no código diz **o que** fazer e **por quê** — nunca o código
pronto. A ordem importa: **ARQ → ORM → AUTH**.

### Trilha ARQ — Arquitetura (camada Repository)
| TODO | Onde | Tarefa |
|---|---|---|
| ARQ-1 | `services/patients.service.ts` | Interface `PatientsRepository` + adapter SQLite; o SQL sai do service |
| ARQ-2 | `services/encounters.service.ts` | Mesmo movimento para Encounter |
| ARQ-3 | `services/medications.service.ts` | Mesmo movimento para MedicationRequest |
| ARQ-4 e ARQ-5 | *(encontre-as)* | Corrigir as **2 violações plantadas** que o `npm run arch` acusa |
| ARQ-6 | `.dependency-cruiser.cjs` | Promover a régua: criar a regra "só repositories importam o driver" (a regra nasce DEPOIS da camada, senão é só ruído) |

### Trilha ORM — Prisma atrás da interface
O passo a passo mora em **`prisma/LEIA-ME.md`** (ORM-1 a ORM-5:
init → `db pull` → `@map`/`@@map` → repositories Prisma → baseline de
migrations). A partir daí vale o invariante **OP-1**: esquema só muda
por migration.

### Trilha AUTH — identidade e permissão
| TODO | Onde | Tarefa |
|---|---|---|
| AUTH-1 | `errors/HttpError.ts` | `UnauthorizedError` (401) e `ForbiddenError` (403) |
| AUTH-2 | *(migration Prisma)* | Tabela `users` (name, email único, password_hash, role) |
| AUTH-3 | `routes/auth.routes.ts` | `register` · `login` · `me` (+ controller + service) |
| AUTH-4 | `validation/auth.schemas.ts` | Schemas de registro e login |
| AUTH-5 | `middlewares/auth.ts` | `requireAuth` — verificação do JWT |
| AUTH-6/7/8 | *(não guiados)* | A Apresentação de Condução **para antes daqui**. Você tem a matriz de permissões e os testes de ataque — descubra o que falta e onde |

**Matriz de permissões** (o contrato da parte não guiada):

| Ação | admin | profissional | recepcao | sem token |
|---|---|---|---|---|
| Ver pacientes/atendimentos | ✅ | ✅ | ✅ | 401 |
| Criar paciente / foto | ✅ | ✅ | ✅ | 401 |
| Registrar atendimento | ✅ | ✅ | ❌ 403 | 401 |
| Ver prescrições | ✅ | ✅ | ❌ 403 | 401 |
| **Prescrever** | ❌ 403 | ✅ *só no atendimento que registrou* | ❌ 403 | 401 |

> A última linha é o coração da atividade: prescrever não é questão de
> **papel**, é questão de **domínio** — nem admin prescreve, e um
> profissional não prescreve no atendimento de outro. Middleware nenhum
> resolve isso sozinho. (`tests/auth.attacks.test.ts`, ATAQUE 6.)

## Escopo fechado de bibliotecas

`express` · `better-sqlite3` · `zod` · `multer` · `prisma`/`@prisma/client`
· `argon2` · `jsonwebtoken` · `dotenv` — **e nada além disso**, para você
e para qualquer agente que trabalhe aqui (está no `AGENTS.md`).

## Problemas comuns

| Sintoma | Causa provável |
|---|---|
| `npm run test` falha em tudo | Esqueceu `npm run db:reset` antes |
| Upload responde 500 em vez de 413 | O tradutor do `LIMIT_FILE_SIZE` no errorHandler foi tocado |
| `mergeParams` — `req.params.id` undefined | Router aninhado sem `{ mergeParams: true }` |
| `arch` verde "do nada" | Alguém editou `.dependency-cruiser.cjs` — isso reprova a entrega (AGENTS.md § Do-not) |
| 401 em tudo depois da trilha AUTH | Falta `JWT_SECRET` no `.env` (copie de `.env.example`) |

---

## O que foi feito, por nível

Os commits seguem os marcos sugeridos: base importada → fim da ARQ → fim
da ORM → AUTH-5 → matriz completa → correções da revisão. A saída do gate
de cada marco está em `docs/evidencias/`, e o registro de IA, em `IA.md`.

### Nível 1: refatorar sem quebrar (ARQ + ORM)
- **ARQ-1..3:** `src/repositories/` tem uma interface (port) por entidade.
  O SQL saiu dos services, que só decidem (404, CNS único) e falam com as
  interfaces importadas de `repositories/index.ts`.
- **ARQ-4:** `encounters.controller.ts` importava o banco para checar se o
  paciente existia. A checagem voltou para o service.
- **ARQ-5:** `medications.service.ts` importava `Request` do express.
  Agora o service recebe `encounterId: number`.
- **ARQ-6:** regra `so-repositories-importam-o-driver` no
  `.dependency-cruiser.cjs` (a única mudança na régua; nenhuma regra foi
  afrouxada).
- **ORM-1..5:**
  - `schema.prisma` via `db pull`, renomeado com `@map`/`@@map`;
  - adapters Prisma no lugar dos SQLite, com as mesmas interfaces;
  - baseline `0_init` marcada como aplicada;
  - `db:reset` passou a ser `prisma migrate reset`.

  O better-sqlite3 e o `src/database.ts` saíram do projeto. No fim da
  ORM, `src/services`, `src/controllers` e `tests/` estavam sem nenhuma
  linha de diff em relação ao fim da ARQ.

### Nível 2: AUTH completa
- **AUTH-1..5:**
  - `UnauthorizedError`/`ForbiddenError`;
  - tabela `users` pela migration `create_users`;
  - register/login/me com argon2 e JWT (`HS256`, segredo só no `.env`);
  - `requireAuth`, que traduz qualquer falha do `jwt.verify` em 401.
- **AUTH-6/7/8 (não guiada):**
  - `requireRole(...)` barra por papel (403) nas rotas;
  - `encounters.professional_id` entrou pela migration `add_encounter_professional`;
  - a regra "só prescreve quem registrou o atendimento" mora em
    `medications.service.ts`, porque depende de um dado do banco que o
    middleware não conhece. A ordem é 404 primeiro, depois 403.
- **Resultado:** os 7 testes de `auth.attacks.test.ts` estão verdes, sem
  nenhum SKIP. A seção AUTH do `requests.http` está ativa. A tela de login
  acende sozinha e o crachá mostra o papel, sem nenhuma mudança em `public/`.
- **Riscos conhecidos, aceitos de propósito:**
  - O `register` é aberto e aceita qualquer papel, inclusive admin. É o
    contrato da atividade, mas em produção só um admin poderia criar contas.
  - O papel fica no token até ele expirar (15 min).

### Nível 3: não feito
Nenhum dos dois caminhos (refresh token ou adapter InMemory) foi
implementado.

## Pergunta de projeto do AUTH-4: por que o login não valida tamanho de senha com 400?

Porque o login não é o lugar de ensinar a regra de senha a ninguém. Se
`POST /login` respondesse **400 "a senha precisa ter 8+ caracteres"**,
haveria duas respostas diferentes para "credencial errada", e cada
diferença é informação de graça para quem está atacando:

- ele descobre a política de senha sem gastar tentativa e corta do
  dicionário tudo que é curto;
- a resposta deixa de ser uniforme. O ATAQUE 5 testa justamente isso: a
  falha de login não pode dizer qual campo errou;
- não protege nada: uma senha curta nunca bate com um hash criado no
  registro, que já exigiu 8+.

A validação de tamanho fica no **registro**, onde ela protege alguma coisa
(a qualidade da senha nova). No login, toda falha é o mesmo
`401 "Credenciais inválidas."`, e o `argon2.verify` roda até quando o
e-mail não existe, para o tempo de resposta também não entregar quais
e-mails estão cadastrados.

## Autoavaliação

**(a) A decisão mais difícil e por quê**

Foi decidir onde colocar a regra "prescrever só no atendimento que
registrou". A primeira ideia era resolver tudo no middleware, já que o
resto da matriz é por papel e o `requireRole` resolve com uma linha por
rota. Só que essa regra não depende de quem a pessoa é, e sim de um dado
do banco: quem registrou aquele atendimento. O middleware só enxerga o
crachá. Para decidir ele teria que consultar o banco, e aí a regra de
negócio vazaria para a borda HTTP. Por isso a regra ficou no
`medications.service.ts`. Primeiro ele busca o atendimento (404 se não
existir) e só depois compara o autor (403). O papel continua barrado na
rota, mas o service confere de novo, para a regra valer em qualquer
porta que chame esse service. Para isso funcionar, o atendimento
precisou passar a guardar o autor (`professional_id`), com uma
migration nova.

**(b) Um achado de IA que recusamos e o motivo**

A revisão adversarial apontou que o `/register` é público e aceita
`role: "admin"` no corpo, ou seja, qualquer pessoa vira admin ou
profissional sem credencial nenhuma. O achado é verdadeiro, e em
produção seria grave. Recusamos porque o contrato da atividade (README,
frontend e testes de ataque) usa justamente o register aberto para
criar os papéis. Fechá-lo mudaria o contrato de auth, e o AGENTS.md
exige aprovação antes de mexer nisso. Deixamos o risco escrito no
README em vez de esconder. Também recusamos o achado de que
atendimentos antigos não aceitam prescrição: isso não é bug, é
exatamente o que a matriz pede.

**(c) O que faríamos diferente começando de novo**

Faríamos uma revisão adversarial no fim de cada trilha, e não uma só no
final cobrindo tudo. Dois problemas que apareceram na revisão (id
gigante dando 500 e corrida no cadastro dando 500 em vez de 409)
nasceram na troca para o Prisma e teriam sido pegos ainda na ORM.
Também rodaríamos os testes de ataque logo que o login respondesse: eles
continuaram em SKIP mesmo com o login pronto, e só depois descobrimos
que o `skip` era decidido antes de o login ser testado. E conferiríamos
o `DATABASE_URL` logo no começo da ORM, porque o Prisma resolve o
caminho a partir da pasta `prisma/`, e isso custou uma volta.
