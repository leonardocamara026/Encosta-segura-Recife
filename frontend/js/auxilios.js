// Tela: Auxílios
async function carregarAuxilios() {
    const lista = document.getElementById('lista-auxilios');
    try {
        const auxilios = await api('/auxilios');
        lista.replaceChildren(
            ...auxilios.map((a) =>
                el(
                    'div',
                    { class: 'card' },
                    el('h3', {}, icone('fa-sack-dollar'), ` ${a.nome}`),
                    el('p', {}, a.descricao),
                    el('p', {}, el('strong', {}, 'Quem tem direito: '), a.publico_alvo),
                    el('p', {}, el('strong', {}, 'Como solicitar: '), a.como_solicitar),
                ),
            ),
        );
    } catch (erro) {
        lista.replaceChildren(el('p', { class: 'vazio' }, erro.message));
    }
}

carregarAuxilios();
