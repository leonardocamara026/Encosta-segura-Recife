// Proteção simples das rotas do servidor público (painel da Defesa Civil).
// A chave NUNCA fica no código: é lida da variável de ambiente CHAVE_SERVIDOR.
const crypto = require('node:crypto');

function compararSeguro(a, b) {
    const ha = crypto.createHash('sha256').update(String(a)).digest();
    const hb = crypto.createHash('sha256').update(String(b)).digest();
    return crypto.timingSafeEqual(ha, hb);
}

function exigirServidor(chaveServidor) {
    return (req, res, next) => {
        if (!chaveServidor) {
            return res.status(503).json({
                erro: 'Painel desativado: defina a variável de ambiente CHAVE_SERVIDOR no servidor.',
            });
        }
        const enviada = req.get('x-chave-servidor');
        if (!enviada || !compararSeguro(enviada, chaveServidor)) {
            return res.status(401).json({ erro: 'Chave do servidor público inválida.' });
        }
        return next();
    };
}

module.exports = { exigirServidor };
