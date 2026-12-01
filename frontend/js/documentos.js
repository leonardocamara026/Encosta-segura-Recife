// Tela: Documentos Perdidos
const NOMES_DOC = { rg: 'RG', cpf: 'CPF', cnh: 'CNH', 'cartao-sus': 'Cartão SUS', outro: 'Outro' };

ligarFormulario('form-documento', '/documentos', () => ({
    situacao: document.getElementById('situacao-doc').value,
    nome_proprietario: document.getElementById('nome-doc').value,
    tipo: document.getElementById('tipo-doc').value,
    local: document.getElementById('local-doc').value,
    contato: document.getElementById('contato-doc').value,
}));

let temporizador;
document.getElementById('busca-nome').addEventListener('input', (evento) => {
    clearTimeout(temporizador);
    const nome = evento.target.value.trim();
    const area = document.getElementById('resultado-busca');
    if (nome.length < 3) {
        area.replaceChildren();
        return;
    }
    temporizador = setTimeout(async () => {
        try {
            const lista = await api(`/documentos?nome=${encodeURIComponent(nome)}`);
            if (lista.length === 0) {
                area.replaceChildren(el('p', { class: 'vazio' }, 'Nenhum documento encontrado com esse nome.'));
                return;
            }
            area.replaceChildren(
                ...lista.map((d) =>
                    el(
                        'p',
                        {},
                        el('strong', {}, `${NOMES_DOC[d.tipo]} - ${d.nome_proprietario}`),
                        el('br'),
                        `${d.situacao === 'encontrado' ? 'Encontrado' : 'Perdido'} em ${d.local} · Protocolo ${d.protocolo}`,
                    ),
                ),
            );
        } catch (erro) {
            area.replaceChildren(el('p', { class: 'vazio' }, erro.message));
        }
    }, 400);
});
