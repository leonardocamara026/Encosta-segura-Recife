// Tela: Preciso de Ajuda
ligarFormulario('form-ajuda', '/pedidos-ajuda', () => ({
    nome: document.getElementById('nome').value,
    telefone: document.getElementById('telefone').value,
    endereco: document.getElementById('endereco').value,
    tipo_ajuda: document.getElementById('tipo-ajuda').value,
    pessoas: document.getElementById('pessoas').value,
    descricao: document.getElementById('descricao').value,
}));
