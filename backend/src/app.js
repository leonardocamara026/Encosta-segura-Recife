// Monta a aplicação Express (separado do server.js para poder testar).
const path = require('node:path');
const express = require('express');
const cors = require('cors');
const { exigirServidor } = require('./autenticacao');
const { rotasOcorrencias } = require('./rotas/ocorrencias');
const { rotasAbrigos } = require('./rotas/abrigos');
const { rotasDocumentos } = require('./rotas/documentos');
const { rotasPedidosAjuda } = require('./rotas/pedidosAjuda');
const { rotasInformativos } = require('./rotas/informativos');

const PASTA_FRONTEND = path.join(__dirname, '..', '..', 'frontend');

function criarApp({ db, chaveServidor = process.env.CHAVE_SERVIDOR } = {}) {
    const app = express();
    const servidor = exigirServidor(chaveServidor);

    app.use(cors());
    app.use(express.json({ limit: '20kb' }));

    app.get('/api/saude', (req, res) => res.json({ status: 'ok' }));
    app.use('/api/ocorrencias', rotasOcorrencias(db, servidor));
    app.use('/api/abrigos', rotasAbrigos(db, servidor));
    app.use('/api/documentos', rotasDocumentos(db));
    app.use('/api/pedidos-ajuda', rotasPedidosAjuda(db, servidor));
    app.use('/api', rotasInformativos(db));

    // Rota inexistente da API
    app.use('/api', (req, res) => res.status(404).json({ erro: 'Rota não encontrada.' }));

    // Serve as telas do front-end em http://localhost:3000
    app.use(express.static(PASTA_FRONTEND));

    // Tratamento central de erros: validação vira 4xx; o resto vira 500 sem expor detalhes
    // eslint-disable-next-line no-unused-vars
    app.use((erro, req, res, next) => {
        if (erro.status && erro.status < 500) {
            const mensagem = erro.type === 'entity.parse.failed' ? 'JSON inválido.' : erro.message;
            return res.status(erro.status).json({ erro: mensagem });
        }
        console.error('Erro interno:', erro.message);
        return res.status(500).json({ erro: 'Erro interno no servidor. Tente novamente.' });
    });

    return app;
}

module.exports = { criarApp };
