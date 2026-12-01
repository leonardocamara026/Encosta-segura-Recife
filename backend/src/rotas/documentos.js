const express = require('express');
const { texto, opcao, gerarProtocolo } = require('../validacao');

const TIPOS = ['rg', 'cpf', 'cnh', 'cartao-sus', 'outro'];
const SITUACOES = ['perdido', 'encontrado'];

function rotasDocumentos(db) {
    const router = express.Router();

    router.post('/', (req, res) => {
        const corpo = req.body ?? {};
        const protocolo = gerarProtocolo('DOC');
        db.prepare(
            `INSERT INTO documentos (protocolo, nome_proprietario, tipo, situacao, local, contato)
             VALUES (?, ?, ?, ?, ?, ?)`,
        ).run(
            protocolo,
            texto(corpo.nome_proprietario, 'nome do proprietário', { max: 120 }),
            opcao(corpo.tipo, 'tipo de documento', TIPOS),
            opcao(corpo.situacao, 'situação', SITUACOES),
            texto(corpo.local, 'local', { max: 200 }),
            texto(corpo.contato, 'contato', { obrigatorio: false, max: 120 }),
        );
        res.status(201).json({ mensagem: 'Documento cadastrado na central de achados e perdidos!', protocolo });
    });

    // Busca pública: ?nome=Maria. Não expõe o contato de quem cadastrou.
    router.get('/', (req, res) => {
        const nome = texto(req.query.nome, 'nome', { obrigatorio: false, max: 120 });
        const sql = `SELECT protocolo, nome_proprietario, tipo, situacao, local, criado_em
                     FROM documentos WHERE situacao != 'devolvido'`;
        const lista = nome
            ? db.prepare(`${sql} AND nome_proprietario LIKE ? ORDER BY id DESC LIMIT 50`).all(`%${nome}%`)
            : db.prepare(`${sql} ORDER BY id DESC LIMIT 50`).all();
        res.json(lista);
    });

    return router;
}

module.exports = { rotasDocumentos };
