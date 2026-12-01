// Tela: Mapa (Leaflet + OpenStreetMap)
const mapa = L.map('mapa').setView([-8.05, -34.9], 12);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '&copy; OpenStreetMap',
}).addTo(mapa);

function marcador(cor) {
    return L.divIcon({
        className: '',
        html: `<div style="width:16px;height:16px;border-radius:50%;background:${cor};border:2px solid white;box-shadow:0 0 3px #000"></div>`,
        iconSize: [16, 16],
    });
}

function popup(...linhas) {
    // Monta o conteúdo com textContent para evitar injeção de HTML
    return el('div', {}, ...linhas.flatMap((linha, i) => (i ? [el('br'), linha] : [linha])));
}

async function carregarMapa() {
    try {
        const [abrigos, ocorrencias] = await Promise.all([api('/abrigos'), api('/ocorrencias')]);
        for (const a of abrigos.filter((x) => x.latitude && x.longitude)) {
            L.marker([a.latitude, a.longitude], { icon: marcador('#00897b') })
                .addTo(mapa)
                .bindPopup(popup(el('strong', {}, a.nome), `Vagas: ${a.vagas_disponiveis}`));
        }
        for (const o of ocorrencias.filter((x) => x.latitude && x.longitude && x.status !== 'resolvida')) {
            L.marker([o.latitude, o.longitude], { icon: marcador('#e53935') })
                .addTo(mapa)
                .bindPopup(popup(el('strong', {}, `Risco: ${o.tipo}`), `Status: ${NOMES_STATUS[o.status]}`));
        }
    } catch (erro) {
        alert(erro.message);
    }
}

carregarMapa();
