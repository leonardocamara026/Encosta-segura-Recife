// Testes automáticos da API (rodar com: npm test)
// Usa banco em memória: não altera o banco real.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { abrirBanco } = require('../src/db');
const { criarApp } = require('../src/app');

const CHAVE = 'chave-de-teste';
let servidor;
let base;

before(async () => {
    const app = criarApp({ db: abrirBanco(':memory:'), chaveServidor: CHAVE });
    await new Promise((ok) => {
        servidor = app.listen(0, '127.0.0.1', ok);
    });
    base = `http://127.0.0.1:${servidor.address().port}/api`;
});

after(() => servidor.close());

function enviar(caminho, metodo, corpo, cabecalhos = {}) {
    return fetch(base + caminho, {
        method: metodo,
        headers: { 'Content-Type': 'application/json', ...cabecalhos },
        body: JSON.stringify(corpo),
    });
}

test('dados iniciais (seed) são carregados', async () => {
    const abrigos = await (await fetch(`${base}/abrigos`)).json();
    assert.equal(abrigos.length, 3);
    const alerta = await (await fetch(`${base}/alertas/ativo`)).json();
    assert.equal(alerta.nivel, 'laranja');
});

test('registra ocorrência e consulta pelo protocolo', async () => {
    const resp = await enviar('/ocorrencias', 'POST', { endereco: 'Rua A, Ibura', tipo: 'barreira', descricao: 'teste' });
    assert.equal(resp.status, 201);
    const { protocolo } = await resp.json();
    assert.match(protocolo, /^OC-[A-Z0-9]{8}$/);

    const item = await (await fetch(`${base}/ocorrencias/${protocolo}`)).json();
    assert.equal(item.endereco, 'Rua A, Ibura');
    assert.equal(item.status, 'aberta');
});

test('rejeita ocorrência inválida', async () => {
    const semEndereco = await enviar('/ocorrencias', 'POST', { tipo: 'barreira' });
    assert.equal(semEndereco.status, 400);
    const tipoErrado = await enviar('/ocorrencias', 'POST', { endereco: 'x', tipo: 'xyz' });
    assert.equal(tipoErrado.status, 400);
});

test('atualizar status exige chave do servidor público', async () => {
    const { protocolo } = await (await enviar('/ocorrencias', 'POST', { endereco: 'Rua B', tipo: 'rachadura' })).json();
    const semChave = await enviar(`/ocorrencias/${protocolo}/status`, 'PATCH', { status: 'resolvida' });
    assert.equal(semChave.status, 401);
    const comChave = await enviar(`/ocorrencias/${protocolo}/status`, 'PATCH', { status: 'resolvida' }, { 'x-chave-servidor': CHAVE });
    assert.equal(comChave.status, 200);
});

test('pedido de ajuda: valida telefone e protege a lista', async () => {
    const ruim = await enviar('/pedidos-ajuda', 'POST', { nome: 'Ana', telefone: '123', endereco: 'Rua C', tipo_ajuda: 'abrigo' });
    assert.equal(ruim.status, 400);
    const ok = await enviar('/pedidos-ajuda', 'POST', { nome: 'Ana', telefone: '(81) 99999-0000', endereco: 'Rua C', tipo_ajuda: 'abrigo', pessoas: 3 });
    assert.equal(ok.status, 201);
    assert.equal((await fetch(`${base}/pedidos-ajuda`)).status, 401);
});

test('documentos: cadastra e busca sem expor contato', async () => {
    await enviar('/documentos', 'POST', { nome_proprietario: 'Maria Souza', tipo: 'rg', situacao: 'encontrado', local: 'Passarinho', contato: '81999990000' });
    const lista = await (await fetch(`${base}/documentos?nome=maria`)).json();
    assert.equal(lista.length, 1);
    assert.equal(lista[0].contato, undefined);
});
