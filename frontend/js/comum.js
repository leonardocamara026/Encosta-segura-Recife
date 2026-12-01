// Funções compartilhadas por todas as telas.

// Endereço da API: se a página foi aberta pelo próprio backend (http://localhost:3000),
// usa caminho relativo; se foi aberta por arquivo ou Live Server, aponta para a porta 3000.
const API_BASE =
    location.protocol.startsWith('http') && location.port === '3000' ? '/api' : 'http://localhost:3000/api';

/** Chama a API e devolve o JSON. Lança erro com a mensagem do servidor. */
async function api(caminho, { metodo = 'GET', corpo, cabecalhos = {} } = {}) {
    let resposta;
    try {
        resposta = await fetch(API_BASE + caminho, {
            method: metodo,
            headers: { 'Content-Type': 'application/json', ...cabecalhos },
            body: corpo ? JSON.stringify(corpo) : undefined,
        });
    } catch {
        throw new Error('Sem conexão com o servidor. Verifique se o backend está ligado (npm start).');
    }
    const dados = await resposta.json().catch(() => null);
    if (!resposta.ok) {
        throw new Error(dados?.erro || `Erro ${resposta.status}`);
    }
    return dados;
}

/** Cria um elemento HTML com segurança (texto via textContent, nunca innerHTML). */
function el(tag, atributos = {}, ...filhos) {
    const elemento = document.createElement(tag);
    for (const [chave, valor] of Object.entries(atributos)) {
        if (chave === 'class') elemento.className = valor;
        else elemento.setAttribute(chave, valor);
    }
    for (const filho of filhos) {
        if (filho === null || filho === undefined) continue;
        elemento.append(filho instanceof Node ? filho : document.createTextNode(String(filho)));
    }
    return elemento;
}

/** Ícone do FontAwesome. */
function icone(nome) {
    return el('i', { class: `fa-solid ${nome}` });
}

/** Mostra mensagem de sucesso/erro numa div .mensagem */
function mostrarMensagem(id, texto, tipo = 'ok') {
    const caixa = document.getElementById(id);
    caixa.textContent = texto;
    caixa.className = `mensagem ${tipo}`;
    caixa.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

/** Link do Google Maps com rota até o endereço/coordenada. */
function linkRota({ latitude, longitude, endereco }) {
    const destino = latitude && longitude ? `${latitude},${longitude}` : `${endereco}, Recife - PE`;
    return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destino)}`;
}

/** Converte "2026-11-23 16:04:22" para "23/11/2026 16:04". */
function formatarData(texto) {
    if (!texto) return '';
    const [data, hora = ''] = texto.split(' ');
    const [ano, mes, dia] = data.split('-');
    return `${dia}/${mes}/${ano} ${hora.slice(0, 5)}`;
}

const NOMES_STATUS = {
    aberta: 'Aberta',
    em_analise: 'Em análise',
    vistoriada: 'Vistoriada',
    resolvida: 'Resolvida',
    aberto: 'Aberto',
    em_atendimento: 'Em atendimento',
    atendido: 'Atendido',
};

/** Envia um formulário para a API, mostrando o protocolo ao final. */
function ligarFormulario(idForm, caminho, montarCorpo, idMensagem = 'mensagem') {
    const form = document.getElementById(idForm);
    if (!form) return;
    form.addEventListener('submit', async (evento) => {
        evento.preventDefault();
        const botao = form.querySelector('button[type="submit"]');
        botao.disabled = true;
        try {
            const resultado = await api(caminho, { metodo: 'POST', corpo: montarCorpo() });
            mostrarMensagem(
                idMensagem,
                `${resultado.mensagem} Anote seu protocolo: ${resultado.protocolo} (consulte em "Protocolos").`,
            );
            form.reset();
        } catch (erro) {
            mostrarMensagem(idMensagem, erro.message, 'erro');
        } finally {
            botao.disabled = false;
        }
    });
}

// Navegação do menu principal
const TELAS = {
    'registrar-risco': 'registrar-risco.html',
    mapa: 'mapa.html',
    abrigos: 'abrigos.html',
    'preciso-ajuda': 'preciso-ajuda.html',
    doacoes: 'doacoes.html',
    documentos: 'documentos.html',
    auxilios: 'auxilios.html',
    protocolos: 'protocolos.html',
};

function navigateTo(pagina) {
    if (pagina === 'emergencia') {
        if (confirm('Deseja ligar agora para a Defesa Civil (199)?')) {
            window.location.href = 'tel:199';
        }
        return;
    }
    if (TELAS[pagina]) window.location.href = TELAS[pagina];
}
