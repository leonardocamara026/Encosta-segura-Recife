const express = require('express');
const { texto, opcao, numero, gerarProtocolo, ErroValidacao } = require('../validacao');

const TIPOS = ['barreira', 'rachadura', 'deslizamento', 'alagamento', 'arvore', 'outro'];
const STATUS = ['aberta', 'em_analise', 'vistoriada', 'resolvida'];

function rotasOcorrencias(db, exigirServidor) {
    const router = express.Router();

    // Cidadão registra um risco
    router.post('/', (req, res) => {
        const corpo = req.body ?? {};
        const dados = {
            protocolo: gerarProtocolo('OC'),
            endereco: texto(corpo.endereco, 'endereço', { max: 200 }),
            latitude: numero(corpo.latitude, 'latitude', { min: -90, max: 90 }),
            longitude: numero(corpo.longitude, 'longitude', { min: -180, max: 180 }),
            tipo: opcao(corpo.tipo, 'tipo', TIPOS),
            descricao: texto(corpo.descricao, 'descrição', { obrigatorio: false, max: 1000 }),
        };
        db.prepare(
            `INSERT INTO ocorrencias (protocolo, endereco, latitude, longitude, tipo, descricao)
             VALUES (?, ?, ?, ?, ?, ?)`,
        ).run(dados.protocolo, dados.endereco, dados.latitude, dados.longitude, dados.tipo, dados.descricao);

        res.status(201).json({
            mensagem: 'Risco registrado com sucesso! A Defesa Civil foi notificada.',
            protocolo: dados.protocolo,
        });
    });

    // Lista (mapa e painel). Filtro opcional: ?status=aberta
    router.get('/', (req, res) => {
        const { status } = req.query;
        if (status) {
            opcao(status, 'status', STATUS);
            return res.json(
                db.prepare('SELECT * FROM ocorrencias WHERE status = ? ORDER BY id DESC').all(status),
            );
        }
        return res.json(db.prepare('SELECT * FROM ocorrencias ORDER BY id DESC').all());
    });

    // Consulta por protocolo
    router.get('/:protocolo', (req, res) => {
        const item = db
            .prepare('SELECT * FROM ocorrencias WHERE protocolo = ?')
            .get(String(req.params.protocolo).toUpperCase());
        if (!item) throw new ErroValidacao('Protocolo não encontrado.', 404);
        res.json(item);
    });

    // Servidor público atualiza o status
    router.patch('/:protocolo/status', exigirServidor, (req, res) => {
        const status = opcao(req.body?.status, 'status', STATUS);
        const resultado = db
            .prepare(
                `UPDATE ocorrencias SET status = ?, atualizado_em = datetime('now', 'localtime')
                 WHERE protocolo = ?`,
            )
            .run(status, String(req.params.protocolo).toUpperCase());
        if (resultado.changes === 0) throw new ErroValidacao('Protocolo não encontrado.', 404);
        res.json({ mensagem: 'Status atualizado.', status });
    });

    return router;
}

module.exports = { rotasOcorrencias, TIPOS, STATUS };
