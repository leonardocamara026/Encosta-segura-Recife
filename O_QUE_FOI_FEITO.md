# O que foi feito no projeto e por quê

Aqui registramos **todas as mudanças** que fizemos para atender o Edital nº 02/2026.2 (AV2 – Banco de Oportunidades) e o **motivo** de cada uma, ligado aos critérios de avaliação.

> **Importante:** os scripts do banco (`schema.sql` e `seed.sql`) já foram testados. Ainda falta rodar os testes da API e conferir as telas, conforme o passo 1 do [PASSO_A_PASSO.md](PASSO_A_PASSO.md).

## Ponto de partida

Como o projeto estava no Checkpoint 2:

- O backend (`backend/server.js`) tinha só 2 rotas: registrar risco e listar riscos.
- Os dados ficavam num arquivo `ocorrencias.json`, não num banco de dados.
- Abrigos, doações e o alerta estavam escritos direto no HTML, sem vir do backend.
- O formulário de Documentos Perdidos mostrava "sucesso", mas não salvava nada.
- 4 botões do menu (Mapa, Preciso de Ajuda, Auxílios, Protocolos) mostravam "em desenvolvimento".
- A pasta `node_modules` (593 arquivos de bibliotecas) estava enviada ao GitHub.
- Muitos estilos estavam escritos direto dentro do HTML, repetidos em cada tela.
- Não havia testes nem documentação técnica.

## O que o edital pede e quanto vale

| Critério | Pontos | O que significa |
|---|---|---|
| Funcionalidade e Aderência | 3,0 | Funcionar sem erros e fazer o que o protótipo da AV1 propôs |
| Qualidade do Código e Boas Práticas | 3,0 | Organização, legibilidade, padrões |
| Estrutura e Persistência de Dados | 2,0 | Modelagem correta, salvar e recuperar informações |
| Pitch e Domínio Técnico | 2,0 | Explicar bem e demonstrar com segurança |

Entregáveis obrigatórios: repositório, **scripts de criação e inserção do banco**, documentação de arquitetura e apresentação ao vivo.

---

## 1. Banco de dados (critério: Persistência de Dados, 2,0 pts)

### O que foi feito

- **`backend/database/schema.sql`**: script que **cria** 8 tabelas: `alertas`, `ocorrencias`, `abrigos`, `pontos_doacao`, `itens_urgentes`, `documentos`, `pedidos_ajuda` e `auxilios`.
- **`backend/database/seed.sql`**: script que **insere** os dados iniciais (alerta, 3 abrigos, pontos de doação, auxílios e 2 ocorrências de exemplo).
- **`backend/src/db.js`**: abre o banco e, na primeira vez, roda os dois scripts sozinho.
- O arquivo `ocorrencias.json` foi apagado. Os 2 registros que estavam nele viraram exemplos no `seed.sql`.

### Por quê

- O edital pede explicitamente **"scripts de criação e inserção de dados"**. Um arquivo `.json` não é banco de dados e não teria esses scripts.
- **Por que SQLite:** é um banco relacional de verdade (usa SQL), mas fica num único arquivo. Não precisa instalar servidor de banco, o que diminui o risco de algo dar errado na apresentação ao vivo.
- **Por que o módulo `node:sqlite`:** já vem dentro do Node.js (versão 22.13 ou mais nova). Assim não é preciso instalar biblioteca extra, nem compilar nada.
- **Regras dentro do banco (`CHECK`, `UNIQUE`, `NOT NULL`):** o próprio banco recusa dado errado, como status inexistente ou mais vagas que a capacidade do abrigo. Isso mostra "modelagem correta", que é o que o critério avalia.
- **Campos de latitude e longitude:** permitem mostrar riscos e abrigos no mapa.
- **Campo `status` com data de atualização:** permite ao cidadão acompanhar o andamento do que registrou.

## 2. Backend / API (critério: Funcionalidade e Qualidade do Código)

### O que foi feito

O antigo `server.js` virou uma estrutura organizada:

| Arquivo | Função |
|---|---|
| `src/server.js` | Só liga o servidor |
| `src/app.js` | Monta a API e também entrega as telas do front-end |
| `src/validacao.js` | Confere os dados recebidos e gera os protocolos |
| `src/autenticacao.js` | Protege as rotas da Defesa Civil |
| `src/rotas/ocorrencias.js` | Registrar, listar, consultar e mudar status de riscos |
| `src/rotas/abrigos.js` | Listar abrigos e atualizar vagas |
| `src/rotas/pedidosAjuda.js` | Pedidos de ajuda |
| `src/rotas/documentos.js` | Achados e perdidos |
| `src/rotas/informativos.js` | Alerta, doações e auxílios |

Ao todo são **16 endpoints** (lista completa em `docs/ARQUITETURA.md`).

### Por quê

- **Um arquivo por assunto:** fica fácil achar e entender o código, o que conta no critério "Organização e legibilidade". Também permite que cada integrante explique a sua parte.
- **`app.js` separado do `server.js`:** os testes conseguem usar a API sem ligar o servidor de verdade.
- **Rotas com prefixo `/api`:** padrão de mercado. Separa claramente os dados das telas.
- **O backend também entrega as telas:** basta abrir `http://localhost:3000`, sem precisar de Live Server. É uma coisa a menos para dar errado na apresentação.
- **Validação de todos os campos:** antes, dava para enviar um registro vazio. Agora o backend responde com mensagem clara em português (ex.: "O campo endereço é obrigatório"). Isso evita "erros críticos", parte do critério de Funcionalidade.
- **Tratamento central de erros:** qualquer erro vira uma resposta organizada (`{ "erro": "..." }`), sem derrubar o servidor e sem mostrar detalhes internos.
- **Protocolos aleatórios** (ex.: `OC-7K3P9QX2`, `AJ-...`, `DOC-...`): o código antigo usava um número aleatório de 0 a 100000, que podia se repetir e era fácil de adivinhar. O prefixo também mostra o tipo do registro.

## 3. Front-end (critério: Funcionalidade e Aderência, 3,0 pts)

### O que foi feito

| Tela | Antes | Agora |
|---|---|---|
| Início | Alerta fixo no HTML | Alerta vem do banco; barra inferior funciona |
| Registrar Risco | Funcionava | Mais tipos de risco, GPS salva as coordenadas, mostra o protocolo na tela |
| Abrigos | Fixo no HTML | Vem do banco, mostra vagas/capacidade; "Traçar Rota" abre o Google Maps |
| Doações | Fixo no HTML | Vem do banco, com horário e botão "Como chegar" |
| Documentos Perdidos | Não salvava | Salva no banco e tem busca por nome |
| **Mapa** | "Em desenvolvimento" | **Novo:** mapa com abrigos e riscos (Leaflet + OpenStreetMap) |
| **Preciso de Ajuda** | "Em desenvolvimento" | **Novo:** formulário que gera protocolo `AJ-...` |
| **Auxílios** | "Em desenvolvimento" | **Novo:** lista vinda do banco |
| **Protocolos** | Não existia | **Novo:** cidadão consulta o andamento pelo protocolo |
| **Painel Defesa Civil** | Não existia | **Novo:** servidor público muda status e vagas |

Organização dos arquivos:

- `frontend/app.js` virou `frontend/js/comum.js` (funções usadas por todas as telas), e cada tela ganhou seu próprio arquivo em `frontend/js/`.
- `abrigos.css` e os estilos escritos dentro do HTML foram juntados no `style.css`.

### Por quê

- O edital diz que a solução **"não é mais uma abstração gráfica"** e deve ter **"interações reais"**. Botões que mostram "em desenvolvimento" e telas com dados fixos contam contra no critério de Funcionalidade.
- O edital fala da jornada do **"cidadão ou servidor público"**. O Painel cria a jornada do servidor público, e a tela Protocolos fecha o ciclo: o cidadão registra, a Defesa Civil atualiza e o cidadão vê a atualização. Isso rende uma ótima demonstração ao vivo.
- **Uma função `api()` em comum:** todas as telas falam com o backend do mesmo jeito, com a mesma mensagem de erro se o servidor estiver desligado. Evita código repetido.
- **Mensagem na tela em vez de `alert()`:** o protocolo fica visível para o cidadão anotar.
- **Estilos num arquivo só:** facilita mudar cores e layout e deixa o HTML mais limpo, o que conta em boas práticas.
- **Leaflet + OpenStreetMap no mapa:** é gratuito e não exige chave de API (o Google Maps exigiria cadastro e cartão).

## 4. Segurança (critério: Qualidade do Código; bom ponto para o pitch)

| Medida | Por quê |
|---|---|
| Consultas SQL com parâmetros `?` | Impede **SQL Injection** (alguém digitar comandos SQL num formulário) |
| Telas montadas com `textContent`, nunca `innerHTML` | Impede **XSS** (alguém cadastrar um texto com código malicioso que rodaria no navegador de outra pessoa) |
| Painel protegido por chave em variável de ambiente (`CHAVE_SERVIDOR`) | Só a Defesa Civil pode mudar status e vagas. A chave **nunca fica no código**, então não vaza no GitHub |
| Comparação da chave em tempo constante | Evita adivinhar a chave medindo o tempo de resposta |
| Nome e telefone de quem pede ajuda só aparecem no painel | Protege dados pessoais (LGPD) |
| A busca de documentos não mostra o contato | Mesmo motivo |
| Limite de tamanho nos dados recebidos (20 KB) e em cada campo | Evita abuso e dados absurdos |

## 5. Boas práticas do repositório (critério: Qualidade do Código)

### O que foi feito

- **`.gitignore`** criado. Os arquivos de `node_modules` foram **retirados do Git**, mas continuam no computador. O banco local (`backend/data/`) também é ignorado.
- **`package.json`** atualizado: nome do projeto, versão mínima do Node e os comandos `npm start`, `npm run dev`, `npm test` e `npm run db:reset`.
- **`.vscode/launch.json`** passou a apontar para a porta 3000.

### Por quê

- `node_modules` no repositório é um erro clássico que professores notam: são centenas de arquivos que qualquer pessoa recria com `npm install`.
- Os comandos padronizados permitem que qualquer integrante (ou o professor) rode o projeto sem precisar saber detalhes.
- O banco local não deve ir pro Git porque muda a cada teste. O que vai pro Git são os **scripts** que o recriam.

## 6. Testes automáticos

### O que foi feito

`backend/tests/api.test.js` tem 6 testes, que rodam com `npm test`:

1. Os dados iniciais são carregados.
2. Uma ocorrência é registrada e depois consultada pelo protocolo.
3. Dados inválidos são recusados.
4. Mudar o status sem a chave é bloqueado, e com a chave funciona.
5. Telefone inválido é recusado e a lista de pedidos é protegida.
6. A busca de documentos não mostra o contato.

### Por quê

- Prova que o sistema "funciona corretamente sem erros críticos" (critério de Funcionalidade).
- Os testes usam um banco temporário, na memória, e não estragam os dados da demonstração.
- É um diferencial no pitch: se o professor perguntar "e se mandar dado errado?", basta rodar `npm test`.
- Dá trabalho concreto para o papel de **QA/Testes** sugerido no edital.

## 7. Documentação (entregável obrigatório)

| Arquivo | Conteúdo | Por quê |
|---|---|---|
| `README.md` | O que é o app, como rodar, estrutura de pastas | Primeira coisa que o professor vê no GitHub |
| `docs/ARQUITETURA.md` | Diagrama das 3 camadas, decisões técnicas, diagrama do banco, lista de endpoints, jornadas do usuário | O edital pede a "Documentação Técnica focada na Arquitetura da Solução"; serve de base para o Template oficial |
| `PASSO_A_PASSO.md` | O que falta fazer, com checklists e roteiro do pitch | Organiza a equipe até a apresentação |
| `O_QUE_FOI_FEITO.md` | Este arquivo | Registro das decisões para toda a equipe conseguir explicar o projeto (critério de Domínio Técnico) |

---

## Resumo: mudança → critério atendido

| Mudança | Critério |
|---|---|
| Banco SQLite + `schema.sql` + `seed.sql` | Persistência de Dados (2,0) + entregável obrigatório |
| Todas as telas funcionando com dados reais | Funcionalidade e Aderência (3,0) |
| Painel da Defesa Civil + Protocolos | Funcionalidade (jornada do servidor público) |
| Código separado por responsabilidade, sem repetição | Qualidade do Código (3,0) |
| Validação, segurança, `.gitignore`, testes | Qualidade do Código (3,0) |
| Documentação de arquitetura e decisões técnicas | Entregável obrigatório + Pitch e Domínio Técnico (2,0) |

## O que **não** foi feito (e está no PASSO_A_PASSO.md)

- Rodar os testes automáticos e conferir todas as telas.
- Commit e envio ao GitHub.
- Comparar tela por tela com o protótipo da AV1. Por exemplo, o envio de foto da ocorrência.
- Trocar os dados de exemplo por dados oficiais da Prefeitura.
- Preencher o Template de Documentação oficial.
- Ensaiar o pitch.
