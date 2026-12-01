// Conexão com o banco SQLite usando o módulo nativo do Node (node:sqlite).
// Não precisa instalar driver: funciona a partir do Node 22.13.
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const PASTA_SQL = path.join(__dirname, '..', 'database');
const CAMINHO_PADRAO = path.join(__dirname, '..', 'data', 'encosta.db');

function lerSql(nome) {
    return fs.readFileSync(path.join(PASTA_SQL, nome), 'utf8');
}

/**
 * Abre (ou cria) o banco, roda o schema.sql e, se o banco estiver vazio,
 * roda o seed.sql com os dados iniciais.
 * Use ':memory:' para um banco temporário (testes).
 */
function abrirBanco(caminho = process.env.DB_PATH || CAMINHO_PADRAO) {
    if (caminho !== ':memory:') {
        fs.mkdirSync(path.dirname(caminho), { recursive: true });
    }
    const db = new DatabaseSync(caminho);
    db.exec(lerSql('schema.sql'));

    const { total } = db.prepare('SELECT COUNT(*) AS total FROM abrigos').get();
    if (total === 0) {
        db.exec(lerSql('seed.sql'));
    }
    return db;
}

module.exports = { abrirBanco, CAMINHO_PADRAO };
