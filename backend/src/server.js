// Ponto de entrada: abre o banco e liga o servidor.
const { abrirBanco } = require('./db');
const { criarApp } = require('./app');

const PORTA = Number(process.env.PORT) || 3000;
const db = abrirBanco();
const app = criarApp({ db });

if (!process.env.CHAVE_SERVIDOR) {
    console.warn('Aviso: CHAVE_SERVIDOR não definida. O painel do servidor público ficará desativado.');
}

app.listen(PORTA, () => {
    console.log(`EncostaSegura Recife rodando! Abra: http://localhost:${PORTA}`);
});
