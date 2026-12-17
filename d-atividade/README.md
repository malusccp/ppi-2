# Mini-Prontuário

Projeto-fio da **Semana 01** de Programação para Internet II (TEC.1052) — IFPI, Campus Teresina Central.

Um prontuário eletrônico deliberadamente pequeno: **pacientes** e, ao final da semana, **atendimentos**. O vocabulário (`Patient`, `Encounter`) é inspirado no padrão HL7 FHIR — não vamos implementar FHIR, apenas nomear como o mercado nomeia.

---

## Antes da primeira aula

```bash
node -v          # precisa ser 22 ou maior
npm install
npm run db:reset # cria database/prontuario.db com 8 pacientes fictícios
npm run dev      # sobe em http://localhost:3000
```

Abra <http://localhost:3000>. Você deve ver o cabeçalho do Mini-Prontuário, o campo de busca e **uma lista vazia** — isso é esperado: as lacunas de código ainda não foram preenchidas.

Teste também <http://localhost:3000/api/health> — deve responder `{"status":"ok"}`.

### Extensões recomendadas do VS Code

| Extensão | Para quê |
|---|---|
| REST Client (`humao.rest-client`) | Executar o `requests.http` sem sair do editor |
| SQLite Viewer (`qwtel.sqlite-viewer`) | Abrir `database/prontuario.db` e ver as tabelas |
| Error Lens (`usernamehw.errorlens`) | Ver o erro do TypeScript na própria linha |

---

## Mapa do projeto

```
mini-prontuario/
├── database/
│   ├── schema.sql        estrutura das tabelas
│   ├── seed.sql          dados fictícios
│   └── prontuario.db     gerado por `npm run db:reset` (não versionado)
├── public/
│   ├── index.html
│   ├── css/
│   └── js/
│       ├── api.js        único arquivo que fala com a rede
│       ├── errors.js     renderApiError: mostra o erro no formato da API
│       ├── state.js
│       ├── render.js
│       └── app.js
├── scripts/reset-db.ts
├── src/
│   ├── database.ts
│   ├── server.ts         monta o app, os routers e o errorHandler
│   ├── routes/           só roteia
│   ├── controllers/      req -> service -> res
│   ├── services/         SQL e regra de negócio
│   ├── errors/           HttpError e subclasses
│   ├── middlewares/      errorHandler, validate (Zod), upload (multer)
│   └── validation/       schemas Zod
├── uploads/              fotos enviadas (não versionado)
└── requests.http         casos de teste da API
```

## O fluxo do frontend

```
  usuário digita
        │
        ▼
  app.js  ──chama──►  state.js       (a ação muda o estado)
                          │
                          │ notify()
                          ▼
                      render.js      (a tela é redesenhada)
                          │
                          ▼
                         DOM
```

**O estado muda. A tela é consequência.**

## As lacunas

Procure por `TODO` no projeto. Elas estão numeradas na ordem em que serão resolvidas:

| Marca | Arquivo | Quando |
|---|---|---|
| `TODO STATE-1` | `public/js/state.js` | Encontro 1 — Prática 1 |
| `TODO RENDER-1` | `public/js/render.js` | Encontro 1 — Prática 1 |
| `TODO STATE-2` | `public/js/state.js` | Encontro 1 — Prática 2 |
| `TODO CSS-1` e `CSS-2` | `public/css/components.css` | Encontro 1 — Prática 3 |
| `TODO 1` | `src/server.ts` | Encontro 2 — Prática 1 |
| `TODO 2` / `TODO API-1` | `src/server.ts`, `public/js/api.js` | Encontro 2 — Prática 2 |
| `TODO 3` | `src/server.ts` | Encontro 2 — Prática 3 |
| `TODO ATIVIDADE 1` | `database/schema.sql` | Atividade extraclasse |

## Regra de escopo da semana

Até a Atividade C: `express`, `better-sqlite3`, `tsx`, `typescript` e o Bootstrap por CDN. Na Atividade C entraram `zod` (validação) e `multer` (upload).

## Problemas comuns

| Sintoma | Causa provável |
|---|---|
| `req.body` é `undefined` | Falta `app.use(express.json())`, ou o cliente não mandou `Content-Type: application/json` |
| `SQLITE_ERROR: no such table` | Rode `npm run db:reset` |
| `npm install` falha em `better-sqlite3` | Node desatualizado ou faltam ferramentas de build. Veja a seção de plano B no guia do professor |
| A página carrega mas a lista fica vazia | Esperado antes de resolver `TODO RENDER-1` |
| `Cannot use import statement outside a module` | Faltou `type="module"` na tag `<script>` |

## Atividade C: camadas, erros, validação e upload

Todo erro sai no mesmo formato, montado só no `errorHandler`:

```json
{ "error": { "message": "Paciente nao encontrado.", "statusCode": 404, "details": null } }
```

Endpoint novo: `POST /api/patients/:id/photo` (multipart, campo `photo`).

| Situação | Status |
|---|---|
| Foto JPEG/PNG até 2MB | 200 com o paciente e `photoUrl` |
| Paciente não existe | 404 |
| Nenhum arquivo enviado | 422 |
| Tipo diferente de JPEG/PNG, ou conteúdo que não é imagem | 422 |
| Arquivo maior que 2MB | 413 |

Para rodar os blocos 16 a 20 do `requests.http`, coloque na raiz do projeto uma `foto-teste.jpg`, uma `foto-grande.jpg` (mais de 2MB) e um `falsa.jpg` (um .txt renomeado).

## Auditoria de segurança do upload (Nível 3)

- [x] **Tipo de arquivo.** O `fileFilter` só aceita `image/jpeg` e `image/png`. Como esse mimetype é o que o cliente declara, testei um .txt renomeado para .jpg e ele passava. Por isso o `verifyImageContent` lê os primeiros bytes do arquivo salvo e confere a assinatura de JPEG/PNG; se não bater, apaga o arquivo e responde 422.
- [x] **Tamanho.** Limite de 2MB no multer. Enviei um arquivo de ~3MB e voltou 413 pelo `errorHandler`, sem sobrar arquivo parcial em `uploads/`.
- [x] **Nome do arquivo.** O nome é sempre `UUID + extensão` gerado no servidor. O nome original do cliente nunca é usado, então `../../server.ts` como filename não tem efeito.
- [x] **Arquivos órfãos.** Se o paciente não existe, o arquivo que o multer já gravou é apagado. Ao trocar a foto, a antiga também é removida.
- [ ] **Ainda não protegido: quem pode chamar.** Não existe autenticação. Qualquer pessoa que alcance a API pode trocar a foto de qualquer paciente, e as fotos em `/uploads` são públicas para quem tiver a URL. Também não há limite de requisições, então alguém pode disparar uploads em sequência e ocupar banda e processamento do servidor.
