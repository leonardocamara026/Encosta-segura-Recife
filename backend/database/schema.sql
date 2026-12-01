-- =====================================================================
-- EncostaSegura Recife - Script de criação do banco (DDL)
-- Banco: SQLite 3
-- Executado automaticamente pelo backend ao iniciar (CREATE ... IF NOT EXISTS).
-- =====================================================================

PRAGMA foreign_keys = ON;

-- Alertas da Defesa Civil exibidos na tela inicial
CREATE TABLE IF NOT EXISTS alertas (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    nivel      TEXT    NOT NULL CHECK (nivel IN ('verde', 'amarelo', 'laranja', 'vermelho')),
    titulo     TEXT    NOT NULL,
    mensagem   TEXT    NOT NULL,
    ativo      INTEGER NOT NULL DEFAULT 1 CHECK (ativo IN (0, 1)),
    criado_em  TEXT    NOT NULL DEFAULT (datetime('now', 'localtime'))
);

-- Ocorrências de risco registradas pelo cidadão (barreira, rachadura...)
CREATE TABLE IF NOT EXISTS ocorrencias (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    protocolo      TEXT    NOT NULL UNIQUE,
    endereco       TEXT    NOT NULL,
    latitude       REAL    CHECK (latitude  BETWEEN -90  AND 90),
    longitude      REAL    CHECK (longitude BETWEEN -180 AND 180),
    tipo           TEXT    NOT NULL CHECK (tipo IN ('barreira', 'rachadura', 'deslizamento', 'alagamento', 'arvore', 'outro')),
    descricao      TEXT,
    status         TEXT    NOT NULL DEFAULT 'aberta'
                   CHECK (status IN ('aberta', 'em_analise', 'vistoriada', 'resolvida')),
    criado_em      TEXT    NOT NULL DEFAULT (datetime('now', 'localtime')),
    atualizado_em  TEXT
);
CREATE INDEX IF NOT EXISTS idx_ocorrencias_status ON ocorrencias (status);

-- Abrigos ativados pela Prefeitura
CREATE TABLE IF NOT EXISTS abrigos (
    id                 INTEGER PRIMARY KEY AUTOINCREMENT,
    nome               TEXT    NOT NULL,
    tipo               TEXT    NOT NULL CHECK (tipo IN ('escola', 'igreja', 'compaz', 'outro')),
    endereco           TEXT    NOT NULL,
    bairro             TEXT    NOT NULL,
    latitude           REAL,
    longitude          REAL,
    capacidade         INTEGER NOT NULL CHECK (capacidade > 0),
    vagas_disponiveis  INTEGER NOT NULL CHECK (vagas_disponiveis >= 0),
    ativo              INTEGER NOT NULL DEFAULT 1 CHECK (ativo IN (0, 1)),
    CHECK (vagas_disponiveis <= capacidade)
);

-- Pontos oficiais de arrecadação de doações
CREATE TABLE IF NOT EXISTS pontos_doacao (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    nome           TEXT NOT NULL,
    endereco       TEXT NOT NULL,
    horario        TEXT,
    itens_aceitos  TEXT
);

-- Itens de maior urgência para doação
CREATE TABLE IF NOT EXISTS itens_urgentes (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    descricao  TEXT NOT NULL UNIQUE
);

-- Central de achados e perdidos de documentos
CREATE TABLE IF NOT EXISTS documentos (
    id                 INTEGER PRIMARY KEY AUTOINCREMENT,
    protocolo          TEXT NOT NULL UNIQUE,
    nome_proprietario  TEXT NOT NULL,
    tipo               TEXT NOT NULL CHECK (tipo IN ('rg', 'cpf', 'cnh', 'cartao-sus', 'outro')),
    situacao           TEXT NOT NULL CHECK (situacao IN ('perdido', 'encontrado', 'devolvido')),
    local              TEXT NOT NULL,
    contato            TEXT,
    criado_em          TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

-- Pedidos de ajuda (tela "Preciso de Ajuda")
CREATE TABLE IF NOT EXISTS pedidos_ajuda (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    protocolo   TEXT    NOT NULL UNIQUE,
    nome        TEXT    NOT NULL,
    telefone    TEXT    NOT NULL,
    endereco    TEXT    NOT NULL,
    tipo_ajuda  TEXT    NOT NULL CHECK (tipo_ajuda IN ('abrigo', 'alimentos', 'resgate', 'saude', 'outro')),
    pessoas     INTEGER NOT NULL DEFAULT 1 CHECK (pessoas BETWEEN 1 AND 50),
    descricao   TEXT,
    status      TEXT    NOT NULL DEFAULT 'aberto' CHECK (status IN ('aberto', 'em_atendimento', 'atendido')),
    criado_em   TEXT    NOT NULL DEFAULT (datetime('now', 'localtime'))
);

-- Auxílios e benefícios (informativo)
CREATE TABLE IF NOT EXISTS auxilios (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    nome            TEXT NOT NULL,
    descricao       TEXT NOT NULL,
    publico_alvo    TEXT NOT NULL,
    como_solicitar  TEXT NOT NULL
);
