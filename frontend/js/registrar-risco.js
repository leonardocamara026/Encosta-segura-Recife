// Tela: Registrar Risco
document.getElementById('btn-localizacao').addEventListener('click', () => {
    if (!navigator.geolocation) {
        alert('Seu navegador não permite obter a localização. Digite o endereço.');
        return;
    }
    navigator.geolocation.getCurrentPosition(
        (posicao) => {
            const { latitude, longitude } = posicao.coords;
            document.getElementById('latitude').value = latitude.toFixed(6);
            document.getElementById('longitude').value = longitude.toFixed(6);
            const campo = document.getElementById('endereco');
            if (!campo.value) campo.value = `Localização atual (${latitude.toFixed(5)}, ${longitude.toFixed(5)})`;
        },
        () => alert('Não foi possível obter a localização. Digite o endereço manualmente.'),
    );
});

ligarFormulario('form-risco', '/ocorrencias', () => ({
    endereco: document.getElementById('endereco').value,
    tipo: document.getElementById('tipo-ocorrencia').value,
    descricao: document.getElementById('descricao').value,
    latitude: document.getElementById('latitude').value || null,
    longitude: document.getElementById('longitude').value || null,
}));
