const express = require('express');
const { numero, ErroValidacao } = require('../validacao');

function rotasAbrigos(db, exigirServidor) {
    const router = express.Router();

    // Abrigos ativos; os com vagas aparecem primeiro
    router.get('/', (req, res) => {
        res.json(
            db
                .prepare(
                    `SELECT * FROM abrigos WHERE ativo = 1
                     ORDER BY (vagas_disponiveis > 0) DESC, vagas_disponiveis DESC`,
                )
                .all(),
        );
    });

    // Servidor público atualiza vagas disponíveis
    router.patch('/:id/vagas', exigirServidor, (req, res) => {
        const id = numero(req.params.id, 'id', { min: 1, max: Number.MAX_SAFE_INTEGER, inteiro: true, obrigatorio: true });
        const abrigo = db.prepare('SELECT capacidade FROM abrigos WHERE id = ?').get(id);
        if (!abrigo) throw new ErroValidacao('Abrigo não encontrado.', 404);
        const vagas = numero(req.body?.vagas_disponiveis, 'vagas_disponiveis', {
            min: 0,
            max: abrigo.capacidade,
            inteiro: true,
            obrigatorio: true,
        });
        db.prepare('UPDATE abrigos SET vagas_disponiveis = ? WHERE id = ?').run(vagas, id);
        res.json({ mensagem: 'Vagas atualizadas.', vagas_disponiveis: vagas });
    });

    return router;
}

module.exports = { rotasAbrigos };
