# EncostaSegura Recife

Aplicativo web para moradores de áreas de encosta do Recife: registrar riscos (barreiras, rachaduras etc.), achar abrigos, pedir ajuda, consultar doações e auxílios, e acompanhar protocolos. Inclui um painel para a Defesa Civil (servidor público) atualizar status e vagas.

Projeto da **AV2 – Banco de Oportunidades (UNINASSAU 2026.2)**.

## Tecnologias

| Camada | Tecnologia |
|---|---|
| Front-end | HTML, CSS e JavaScript puro, Leaflet (mapa), Font Awesome |
| Back-end | Node.js 22.13+ com Express 5 (API REST) |
| Banco de dados | SQLite pelo módulo nativo `node:sqlite` (não precisa instalar driver) |
| Testes | `node:test` (já vem no Node) |

## Como rodar

Pré-requisito: **Node.js 22.13 ou superior** (de preferência o LTS 24). Confira com `node --version`.

```bash
cd backend
npm install
npm start
```

Abra **http://localhost:3000**. O próprio backend entrega as telas.

Na primeira execução, o banco `backend/data/encosta.db` é criado sozinho com `database/schema.sql` (tabelas) e `database/seed.sql` (dados iniciais).

### Painel da Defesa Civil (opcional)

O painel (`/painel.html`) só funciona se a variável de ambiente `CHAVE_SERVIDOR` estiver definida. **A chave nunca fica no código.**

```bash
# Linux/macOS/WSL
CHAVE_SERVIDOR="escolha-uma-chave" npm start
# Windows PowerShell
$env:CHAVE_SERVIDOR="escolha-uma-chave"; npm start
```

### Outros comandos (dentro de `backend/`)

| Comando | O que faz |
|---|---|
| `npm test` | Roda os testes automáticos da API (usa banco em memória) |
| `npm run dev` | Inicia reiniciando sozinho quando o código muda |
| `npm run db:reset` | Apaga o banco local; ao iniciar, ele é recriado com os dados iniciais |

## Estrutura

```
backend/
  database/schema.sql   -> script de criação (DDL)
  database/seed.sql     -> script de inserção (DML)
  src/server.js         -> liga o servidor
  src/app.js            -> monta a API e serve o front-end
  src/db.js             -> conexão com o SQLite
  src/validacao.js      -> validação de entradas e geração de protocolo
  src/autenticacao.js   -> proteção das rotas da Defesa Civil
  src/rotas/            -> um arquivo por recurso da API
  tests/api.test.js     -> testes automáticos
frontend/
  *.html                -> uma tela por arquivo
  js/comum.js           -> funções compartilhadas (chamada à API, navegação)
  js/<tela>.js          -> lógica de cada tela
  style.css
docs/ARQUITETURA.md     -> documentação técnica (arquitetura, banco, endpoints)
PASSO_A_PASSO.md        -> o que falta para cumprir o edital da AV2
O_QUE_FOI_FEITO.md      -> todas as mudanças feitas e o motivo de cada uma
```

## Endpoints principais

Veja a lista completa em [docs/ARQUITETURA.md](docs/ARQUITETURA.md#4-api-rest).
