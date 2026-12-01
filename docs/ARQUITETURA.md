# Documentação Técnica – Arquitetura da Solução

**Projeto:** EncostaSegura Recife
**Desafio:** Banco de Oportunidades – Prefeitura do Recife (AV2 2026.2)

> Use este arquivo para preencher o **Template de Documentação** oficial da disciplina (seção de Arquitetura).

## 1. Visão geral

O app tem dois públicos:

- **Cidadão** (morador de encosta): registra riscos, pede ajuda, encontra abrigos e doações, consulta auxílios e acompanha protocolos.
- **Servidor público** (Defesa Civil): no painel, vê as ocorrências e os pedidos de ajuda, muda o status deles e atualiza as vagas dos abrigos.

## 2. Arquitetura

Arquitetura **cliente-servidor em 3 camadas**:

```mermaid
flowchart LR
    U[Cidadão / Servidor público<br/>navegador ou celular] -->|HTTP| F[Front-end<br/>HTML + CSS + JS]
    F -->|fetch JSON /api/...| B[Back-end<br/>Node.js + Express 5]
    B -->|SQL com parâmetros| D[(SQLite<br/>encosta.db)]
    F -->|mapa| M[OpenStreetMap / Leaflet]
    F -->|rota| G[Google Maps]
```

| Camada | Responsabilidade | Arquivos |
|---|---|---|
| Apresentação | Telas, formulários, chamadas à API | `frontend/` |
| Aplicação (API REST) | Rotas, validação, regras de negócio, autenticação do painel | `backend/src/` |
| Dados | Tabelas, restrições (CHECK, UNIQUE), dados iniciais | `backend/database/` |

**Decisões técnicas (para o pitch):**

- **Express 5:** simples, muito usado e trata erros de rotas automaticamente.
- **SQLite (`node:sqlite`):** banco relacional de verdade, num arquivo só. Não precisa de servidor de banco nem de driver extra, então é fácil de rodar na apresentação. Para produção, os mesmos scripts migram para PostgreSQL com poucas mudanças.
- **`app.js` separado do `server.js`:** permite testar a API sem ligar o servidor real.
- **Protocolos aleatórios** (`OC-7K3P9QX2`): impedem que alguém adivinhe o protocolo de outra pessoa.
- **Segurança:** consultas SQL sempre com parâmetros `?` (evita SQL Injection); validação de todos os campos no backend; front-end monta o HTML com `textContent` (evita XSS); rotas da Defesa Civil protegidas por chave lida de variável de ambiente; dados pessoais (nome/telefone) só aparecem no painel.

## 3. Modelo de dados

```mermaid
erDiagram
    OCORRENCIAS {
        int id PK
        text protocolo UK
        text endereco
        real latitude
        real longitude
        text tipo
        text descricao
        text status
        text criado_em
        text atualizado_em
    }
    PEDIDOS_AJUDA {
        int id PK
        text protocolo UK
        text nome
        text telefone
        text endereco
        text tipo_ajuda
        int pessoas
        text descricao
        text status
        text criado_em
    }
    DOCUMENTOS {
        int id PK
        text protocolo UK
        text nome_proprietario
        text tipo
        text situacao
        text local
        text contato
        text criado_em
    }
    ABRIGOS {
        int id PK
        text nome
        text tipo
        text endereco
        text bairro
        real latitude
        real longitude
        int capacidade
        int vagas_disponiveis
        int ativo
    }
    PONTOS_DOACAO {
        int id PK
        text nome
        text endereco
        text horario
        text itens_aceitos
    }
    ITENS_URGENTES {
        int id PK
        text descricao UK
    }
    AUXILIOS {
        int id PK
        text nome
        text descricao
        text publico_alvo
        text como_solicitar
    }
    ALERTAS {
        int id PK
        text nivel
        text titulo
        text mensagem
        int ativo
        text criado_em
    }
```

As tabelas são independentes (sem chaves estrangeiras): cada registro do cidadão é identificado pelo **protocolo**. Uma melhoria futura é criar a tabela `usuarios` e ligar ocorrências e pedidos a ela.

Restrições importantes:

- `tipo`, `status`, `nivel` e `situacao` só aceitam valores de uma lista (`CHECK`).
- `vagas_disponiveis` fica sempre entre 0 e `capacidade`.
- `protocolo` é `UNIQUE`.

Scripts: [`backend/database/schema.sql`](../backend/database/schema.sql) (criação) e [`backend/database/seed.sql`](../backend/database/seed.sql) (inserção).

## 4. API REST

Base: `http://localhost:3000/api`. As rotas marcadas com **(restrita)** exigem o cabeçalho `x-chave-servidor`.

| Método | Rota | Descrição |
|---|---|---|
| GET | `/saude` | Verifica se a API está no ar |
| GET | `/alertas/ativo` | Alerta ativo da tela inicial |
| POST | `/ocorrencias` | Registra risco → devolve protocolo `OC-...` |
| GET | `/ocorrencias?status=aberta` | Lista ocorrências (mapa/painel) |
| GET | `/ocorrencias/:protocolo` | Consulta uma ocorrência |
| PATCH (restrita) | `/ocorrencias/:protocolo/status` | Altera status (`aberta`, `em_analise`, `vistoriada`, `resolvida`) |
| GET | `/abrigos` | Abrigos ativos (com vagas primeiro) |
| PATCH (restrita) | `/abrigos/:id/vagas` | Atualiza vagas disponíveis |
| POST | `/pedidos-ajuda` | Cria pedido de ajuda → protocolo `AJ-...` |
| GET (restrita) | `/pedidos-ajuda` | Lista pedidos (tem dados pessoais) |
| GET | `/pedidos-ajuda/:protocolo` | Andamento do pedido, sem dados pessoais |
| PATCH (restrita) | `/pedidos-ajuda/:protocolo/status` | Altera status |
| POST | `/documentos` | Cadastra documento perdido/encontrado → `DOC-...` |
| GET | `/documentos?nome=` | Busca documentos (sem o contato) |
| GET | `/doacoes` | Itens urgentes e pontos de arrecadação |
| GET | `/auxilios` | Lista de auxílios |

Erros sempre voltam como `{ "erro": "mensagem" }`, com código 400 (dados inválidos), 401 (chave errada), 404 (não encontrado) ou 500.

Exemplo:

```bash
curl -X POST http://localhost:3000/api/ocorrencias \
  -H "Content-Type: application/json" \
  -d '{"endereco":"Rua X, Ibura","tipo":"barreira","descricao":"Terra cedendo"}'
# {"mensagem":"Risco registrado com sucesso! ...","protocolo":"OC-7K3P9QX2"}
```

## 5. Jornadas do usuário

1. **Registrar risco:** Início → Registrar Risco → preenche endereço (ou usa GPS), tipo e descrição → recebe protocolo.
2. **Acompanhar:** Protocolos → digita o protocolo → vê o status atualizado pela Defesa Civil.
3. **Defesa Civil:** Painel → informa a chave → muda o status da ocorrência → o cidadão vê a mudança na consulta.
4. **Abrigo:** Abrigos → vê as vagas em tempo real → "Traçar Rota" abre o Google Maps.
5. **Preciso de ajuda:** formulário → protocolo `AJ-...` → aparece no painel.

## 6. Testes

`npm test` (pasta `backend/`) roda testes automáticos que cobrem: carga dos dados iniciais, cadastro e consulta de ocorrência, rejeição de dados inválidos, proteção das rotas da Defesa Civil, validação de telefone e privacidade da busca de documentos.
