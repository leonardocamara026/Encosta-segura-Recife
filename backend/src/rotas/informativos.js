// Rotas somente-leitura: alertas, doações e auxílios.
const express = require('express');

function rotasInformativos(db) {
    const router = express.Router();

    router.get('/alertas/ativo', (req, res) => {
        const alerta = db.prepare('SELECT * FROM alertas WHERE ativo = 1 ORDER BY id DESC LIMIT 1').get();
        res.json(alerta ?? null);
    });

    router.get('/doacoes', (req, res) => {
        res.json({
            itens_urgentes: db.prepare('SELECT descricao FROM itens_urgentes ORDER BY id').all().map((i) => i.descricao),
            pontos: db.prepare('SELECT * FROM pontos_doacao ORDER BY id').all(),
        });
    });

    router.get('/auxilios', (req, res) => {
        res.json(db.prepare('SELECT * FROM auxilios ORDER BY id').all());
    });

    return router;
}

module.exports = { rotasInformativos };
