// Tela: Consulta de protocolo
document.getElementById('form-protocolo').addEventListener('submit', async (evento) => {
    evento.preventDefault();
    const codigo = document.getElementById('protocolo').value.trim().toUpperCase();
    const resultado = document.getElementById('resultado');
    document.getElementById('mensagem').className = 'mensagem';
    resultado.replaceChildren();

    const rota = codigo.startsWith('AJ-') ? '/pedidos-ajuda/' : codigo.startsWith('OC-') ? '/ocorrencias/' : null;
    if (!rota) {
        mostrarMensagem('mensagem', 'Protocolo inválido. Ele começa com OC- (risco) ou AJ- (pedido de ajuda).', 'erro');
        return;
    }
    try {
        const item = await api(rota + encodeURIComponent(codigo));
        resultado.replaceChildren(
            el(
                'div',
                { class: 'card' },
                el('h3', {}, icone('fa-clipboard-list'), ` ${item.protocolo}`),
                el('p', {}, el('strong', {}, 'Tipo: '), item.tipo || item.tipo_ajuda),
                el('p', {}, el('strong', {}, 'Status: '), NOMES_STATUS[item.status]),
                el('p', {}, el('strong', {}, 'Aberto em: '), formatarData(item.criado_em)),
                item.atualizado_em ? el('p', {}, el('strong', {}, 'Atualizado em: '), formatarData(item.atualizado_em)) : null,
            ),
        );
    } catch (erro) {
        mostrarMensagem('mensagem', erro.message, 'erro');
    }
});
