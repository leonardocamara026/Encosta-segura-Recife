-- =====================================================================
-- EncostaSegura Recife - Script de inserção de dados iniciais (DML)
-- Executado automaticamente na primeira vez que o banco é criado.
-- ATENÇÃO: dados ILUSTRATIVOS para a demonstração da AV2.
-- Confirmar endereços, vagas e auxílios reais com a Prefeitura/Defesa Civil.
-- =====================================================================

INSERT INTO alertas (nivel, titulo, mensagem, ativo) VALUES
('laranja', 'Alerta - Nível Laranja',
 'Chuva forte nas próximas 24h. Até 80 mm previstos. Moradores de encostas devem ficar atentos.', 1);

INSERT INTO abrigos (nome, tipo, endereco, bairro, latitude, longitude, capacidade, vagas_disponiveis, ativo) VALUES
('Escola Municipal de Água Fria', 'escola', 'Rua Alto do Pascoal, S/N', 'Água Fria', -8.0230, -34.8990, 60, 45, 1),
('Igreja Matriz de Casa Amarela', 'igreja', 'Rua Padre Lemos, 44', 'Casa Amarela', -8.0280, -34.9170, 40, 0, 1),
('Compaz Eduardo Campos', 'compaz', 'Av. Aníbal Benévolo, S/N', 'Alto Santa Terezinha', -8.0110, -34.9050, 120, 80, 1);

INSERT INTO pontos_doacao (nome, endereco, horario, itens_aceitos) VALUES
('Sede da Prefeitura do Recife', 'Av. Cais do Apolo, 925 - Bairro do Recife', 'Seg a Sex, 8h às 17h', 'Água, alimentos, roupas'),
('Compaz Eduardo Campos', 'Av. Aníbal Benévolo, S/N - Alto Santa Terezinha', 'Todos os dias, 8h às 20h', 'Colchões, roupas de cama, produtos de higiene');

INSERT INTO itens_urgentes (descricao) VALUES
('Água potável'), ('Alimentos não perecíveis'), ('Colchões'), ('Roupas de cama');

INSERT INTO auxilios (nome, descricao, publico_alvo, como_solicitar) VALUES
('Auxílio Acolhimento (exemplo)', 'Apoio financeiro temporário para famílias desalojadas por chuvas.',
 'Famílias com imóvel interditado pela Defesa Civil.', 'Procurar o CRAS do bairro com documento com foto e laudo de interdição.'),
('Aluguel Social (exemplo)', 'Pagamento mensal de aluguel enquanto a família aguarda moradia definitiva.',
 'Famílias removidas de áreas de risco.', 'Cadastro na Secretaria de Habitação após vistoria.'),
('Kit Emergencial (exemplo)', 'Entrega de cesta básica, colchão e kit de higiene.',
 'Famílias atingidas por desastres.', 'Solicitar pela tela "Preciso de Ajuda" ou nos abrigos.');

INSERT INTO ocorrencias (protocolo, endereco, tipo, descricao, status) VALUES
('OC-DEMO01', 'Rua exemplo, Água Fria', 'rachadura', 'Rachadura na parede, coberta com lona.', 'em_analise'),
('OC-DEMO02', 'Guabiraba', 'barreira', 'Barreira desmoronando, colocando em risco duas famílias.', 'aberta');
