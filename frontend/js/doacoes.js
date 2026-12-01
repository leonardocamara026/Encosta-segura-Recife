// Tela: Doações
async function carregarDoacoes() {
    const pontos = document.getElementById('lista-pontos');
    try {
        const dados = await api('/doacoes');
        document.getElementById('itens-urgentes').textContent = dados.itens_urgentes.join(', ') + '.';
        pontos.replaceChildren(
            ...dados.pontos.map((p) =>
                el(
                    'div',
                    { class: 'ponto' },
                    el('p', {}, el('strong', {}, p.nome)),
                    el('p', {}, icone('fa-location-dot'), ` ${p.endereco}`),
                    p.horario ? el('p', {}, icone('fa-clock'), ` ${p.horario}`) : null,
                    p.itens_aceitos ? el('p', {}, icone('fa-box-open'), ` Aceita: ${p.itens_aceitos}`) : null,
                    el('a', { class: 'btn-rota', href: linkRota(p), target: '_blank', rel: 'noopener' }, icone('fa-route'), ' Como chegar'),
                    el('hr', { style: 'border:0;border-top:1px solid #eee;margin:15px 0' }),
                ),
            ),
        );
    } catch (erro) {
        pontos.replaceChildren(el('p', { class: 'vazio' }, erro.message));
    }
}

carregarDoacoes();
