// Tela: Painel do servidor público (Defesa Civil)
// A chave fica só na memória da aba (sessionStorage), nunca no código.
let chave = sessionStorage.getItem('chaveServidor') || '';

const comChave = (opcoes = {}) => ({ ...opcoes, cabecalhos: { 'x-chave-servidor': chave } });

function seletorStatus(opcoes, atual, aoSalvar) {
    const select = el('select', {}, ...opcoes.map((s) => el('option', { value: s }, NOMES_STATUS[s])));
    select.value = atual;
    const botao = el('button', { type: 'button' }, 'Salvar');
    botao.addEventListener('click', () => aoSalvar(select.value));
    return el('div', { class: 'linha-acoes' }, select, botao);
}

async function salvar(caminho, corpo) {
    try {
        const r = await api(caminho, comChave({ metodo: 'PATCH', corpo }));
        mostrarMensagem('mensagem', r.mensagem);
        await carregarPainel();
    } catch (erro) {
        mostrarMensagem('mensagem', erro.message, 'erro');
    }
}

async function carregarPainel() {
    const [ocorrencias, pedidos, abrigos] = await Promise.all([
        api('/ocorrencias'),
        api('/pedidos-ajuda', comChave()),
        api('/abrigos'),
    ]);

    document.getElementById('lista-ocorrencias').replaceChildren(
        ...ocorrencias.map((o) =>
            el(
                'div',
                { class: 'card' },
                el('p', {}, el('strong', {}, `${o.protocolo} · ${o.tipo}`), ` (${formatarData(o.criado_em)})`),
                el('p', {}, o.endereco),
                o.descricao ? el('p', {}, o.descricao) : null,
                seletorStatus(['aberta', 'em_analise', 'vistoriada', 'resolvida'], o.status, (s) =>
                    salvar(`/ocorrencias/${o.protocolo}/status`, { status: s }),
                ),
            ),
        ),
    );

    document.getElementById('lista-pedidos').replaceChildren(
        ...(pedidos.length ? pedidos : [null]).map((p) =>
            p
                ? el(
                      'div',
                      { class: 'card' },
                      el('p', {}, el('strong', {}, `${p.protocolo} · ${p.tipo_ajuda} · ${p.pessoas} pessoa(s)`)),
                      el('p', {}, `${p.nome} · ${p.telefone}`),
                      el('p', {}, p.endereco),
                      p.descricao ? el('p', {}, p.descricao) : null,
                      seletorStatus(['aberto', 'em_atendimento', 'atendido'], p.status, (s) =>
                          salvar(`/pedidos-ajuda/${p.protocolo}/status`, { status: s }),
                      ),
                  )
                : el('p', { class: 'vazio' }, 'Nenhum pedido de ajuda.'),
        ),
    );

    document.getElementById('lista-abrigos').replaceChildren(
        ...abrigos.map((a) => {
            const campo = el('input', { type: 'number', min: '0', max: String(a.capacidade), value: String(a.vagas_disponiveis) });
            const botao = el('button', { type: 'button' }, 'Salvar');
            botao.addEventListener('click', () => salvar(`/abrigos/${a.id}/vagas`, { vagas_disponiveis: Number(campo.value) }));
            return el('div', { class: 'card' }, el('p', {}, el('strong', {}, a.nome), ` (capacidade ${a.capacidade})`), el('div', { class: 'linha-acoes' }, campo, botao));
        }),
    );
}

async function entrar() {
    try {
        await carregarPainel();
        sessionStorage.setItem('chaveServidor', chave);
        document.getElementById('form-chave').hidden = true;
        document.getElementById('area-painel').hidden = false;
    } catch (erro) {
        sessionStorage.removeItem('chaveServidor');
        mostrarMensagem('mensagem', erro.message, 'erro');
    }
}

document.getElementById('form-chave').addEventListener('submit', (evento) => {
    evento.preventDefault();
    chave = document.getElementById('chave').value;
    entrar();
});

if (chave) entrar();
