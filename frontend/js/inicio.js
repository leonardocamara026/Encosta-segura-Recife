// Tela inicial: carrega o alerta ativo do banco
async function carregarAlerta() {
    const caixa = document.getElementById('alerta');
    try {
        const alerta = await api('/alertas/ativo');
        if (!alerta) {
            caixa.hidden = true;
            return;
        }
        caixa.className = `alert-box alerta-${alerta.nivel}`;
        caixa.replaceChildren(el('h3', {}, icone('fa-cloud-showers-heavy'), ` ${alerta.titulo}`), el('p', {}, alerta.mensagem));
    } catch (erro) {
        caixa.className = 'alert-box alerta-vermelho';
        caixa.replaceChildren(el('p', {}, erro.message));
    }
}

carregarAlerta();
