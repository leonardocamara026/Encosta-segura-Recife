// Funções de validação e utilitários compartilhados pelas rotas.
const crypto = require('node:crypto');

class ErroValidacao extends Error {
    constructor(mensagem, status = 400) {
        super(mensagem);
        this.status = status;
    }
}

/** Valida um texto: remove espaços extras, checa obrigatório e tamanho máximo. */
function texto(valor, campo, { obrigatorio = true, max = 255 } = {}) {
    if (valor === undefined || valor === null || String(valor).trim() === '') {
        if (obrigatorio) throw new ErroValidacao(`O campo "${campo}" é obrigatório.`);
        return null;
    }
    const limpo = String(valor).trim();
    if (limpo.length > max) {
        throw new ErroValidacao(`O campo "${campo}" pode ter no máximo ${max} caracteres.`);
    }
    return limpo;
}

/** Garante que o valor está numa lista de opções permitidas. */
function opcao(valor, campo, permitidas) {
    if (!permitidas.includes(valor)) {
        throw new ErroValidacao(`Valor inválido para "${campo}". Use: ${permitidas.join(', ')}.`);
    }
    return valor;
}

/** Número opcional dentro de um intervalo. */
function numero(valor, campo, { min, max, obrigatorio = false, inteiro = false } = {}) {
    if (valor === undefined || valor === null || valor === '') {
        if (obrigatorio) throw new ErroValidacao(`O campo "${campo}" é obrigatório.`);
        return null;
    }
    const n = Number(valor);
    if (!Number.isFinite(n) || n < min || n > max || (inteiro && !Number.isInteger(n))) {
        throw new ErroValidacao(`O campo "${campo}" deve ser um número entre ${min} e ${max}.`);
    }
    return n;
}

/** Telefone: aceita só dígitos, espaços, parênteses, + e -. Precisa ter 10 a 13 dígitos. */
function telefone(valor) {
    const limpo = texto(valor, 'telefone', { max: 20 });
    const digitos = limpo.replace(/\D/g, '');
    if (!/^[\d\s()+-]+$/.test(limpo) || digitos.length < 10 || digitos.length > 13) {
        throw new ErroValidacao('Telefone inválido. Ex.: (81) 99999-9999');
    }
    return limpo;
}

/** Gera um protocolo difícil de adivinhar, ex.: OC-7K3P9QX2 */
const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function gerarProtocolo(prefixo) {
    let codigo = '';
    for (let i = 0; i < 8; i += 1) {
        codigo += ALFABETO[crypto.randomInt(ALFABETO.length)];
    }
    return `${prefixo}-${codigo}`;
}

module.exports = { ErroValidacao, texto, opcao, numero, telefone, gerarProtocolo };
