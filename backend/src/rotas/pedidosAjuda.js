const express = require('express');
const { texto, opcao, numero, telefone, gerarProtocolo, ErroValidacao } = require('../validacao');

const TIPOS = ['abrigo', 'alimentos', 'resgate', 'saude', 'outro'];
const STATUS = ['aberto', 'em_atendimento', 'atendido'];

function rotasPedidosAjuda(db, exigirServidor) {
    const router = express.Router();

    router.post('/', (req, res) => {
        const corpo = req.body ?? {};
        const protocolo = gerarProtocolo('AJ');
        db.prepare(
            `INSERT INTO pedidos_ajuda (protocolo, nome, telefone, endereco, tipo_ajuda, pessoas, descricao)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
        ).run(
            protocolo,
            texto(corpo.nome, 'nome', { max: 120 }),
            telefone(corpo.telefone),
            texto(corpo.endereco, 'endereço', { max: 200 }),
            opcao(corpo.tipo_ajuda, 'tipo de ajuda', TIPOS),
            numero(corpo.pessoas, 'pessoas', { min: 1, max: 50, inteiro: true }) ?? 1,
            texto(corpo.descricao, 'descrição', { obrigatorio: false, max: 1000 }),
        );
        res.status(201).json({ mensagem: 'Pedido de ajuda enviado! Uma equipe entrará em contato.', protocolo });
    });

    // Contém dados pessoais (nome/telefone): só o servidor público vê a lista
    router.get('/', exigirServidor, (req, res) => {
        res.json(db.prepare('SELECT * FROM pedidos_ajuda ORDER BY id DESC').all());
    });

    // Cidadão consulta o andamento pelo protocolo (sem dados pessoais)
    router.get('/:protocolo', (req, res) => {
        const item = db
            .prepare('SELECT protocolo, tipo_ajuda, status, criado_em FROM pedidos_ajuda WHERE protocolo = ?')
            .get(String(req.params.protocolo).toUpperCase());
        if (!item) throw new ErroValidacao('Protocolo não encontrado.', 404);
        res.json(item);
    });

    router.patch('/:protocolo/status', exigirServidor, (req, res) => {
        const status = opcao(req.body?.status, 'status', STATUS);
        const resultado = db
            .prepare('UPDATE pedidos_ajuda SET status = ? WHERE protocolo = ?')
            .run(status, String(req.params.protocolo).toUpperCase());
        if (resultado.changes === 0) throw new ErroValidacao('Protocolo não encontrado.', 404);
        res.json({ mensagem: 'Status atualizado.', status });
    });

    return router;
}

module.exports = { rotasPedidosAjuda };
