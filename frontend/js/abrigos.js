// Tela: Abrigos (dados vindos do banco)
const ICONES_ABRIGO = { escola: 'fa-school', igreja: 'fa-church', compaz: 'fa-building-shield', outro: 'fa-house' };

async function carregarAbrigos() {
    const lista = document.getElementById('lista-abrigos');
    try {
        const abrigos = await api('/abrigos');
        lista.replaceChildren(
            ...abrigos.map((a) => {
                const temVaga = a.vagas_disponiveis > 0;
                return el(
                    'div',
                    { class: 'card' },
                    el(
                        'div',
                        { class: 'abrigo-header' },
                        el('h3', {}, icone(ICONES_ABRIGO[a.tipo] || 'fa-house'), ` ${a.nome}`),
                        el('span', { class: `badge ${temVaga ? 'open' : 'full'}` }, temVaga ? 'Com vagas' : 'Lotação Máxima'),
                    ),
                    el('p', {}, icone('fa-location-dot'), ` ${a.endereco} - ${a.bairro}`),
                    el('p', {}, icone('fa-bed'), ` Vagas: ${a.vagas_disponiveis} de ${a.capacidade}`),
                    el(
                        'a',
                        {
                            class: `btn-rota${temVaga ? '' : ' btn-disabled'}`,
                            href: linkRota(a),
                            target: '_blank',
                            rel: 'noopener',
                        },
                        icone('fa-route'),
                        ' Traçar Rota',
                    ),
                );
            }),
        );
        if (abrigos.length === 0) lista.replaceChildren(el('p', { class: 'vazio' }, 'Nenhum abrigo ativo no momento.'));
    } catch (erro) {
        lista.replaceChildren(el('p', { class: 'vazio' }, erro.message));
    }
}

carregarAbrigos();
