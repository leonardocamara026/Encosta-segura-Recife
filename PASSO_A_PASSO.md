# Passo a passo – o que falta para fechar a AV2

Checklist da equipe com tudo o que ainda precisa ser feito até a apresentação.

Edital nº 02/2026.2 – Projeto Prático AV2 (Banco de Oportunidades) – Prof. Breno Holanda

**Hoje: 23/11/2026.** Próximos prazos:

| Data | Etapa | Situação |
|---|---|---|
| 30/10 | Checkpoint 1 – repositório com todos os membros + modelagem/DDL | Confirmar que os 5 membros estão no GitHub (passo 3) |
| 13/11 | Checkpoint 2 – endpoints + conexão com banco | Feito (banco SQLite + 16 endpoints) |
| **27/11** | **Checkpoint 3 – MVP integrado, front consumindo back** | Implementado. **Falta testar e enviar (passos 1 e 2)** |
| 01 a 08/12 | Apresentação: pitch, repositório final, demo ao vivo | Passos 4 a 8 |

---

## O que já fizemos

- **Banco de dados de verdade:** SQLite com `backend/database/schema.sql` (criação de 8 tabelas com restrições) e `backend/database/seed.sql` (dados iniciais). Isso substitui o antigo `ocorrencias.json`. São os "scripts de criação e inserção" pedidos no edital.
- **API organizada:** 16 endpoints divididos por recurso em `backend/src/rotas/`, com validação, tratamento de erros e protocolos aleatórios.
- **Todas as 8 telas do menu funcionando e salvando ou lendo do banco:** Registrar Risco, Mapa (novo), Abrigos (vagas vêm do banco), Preciso de Ajuda (novo), Doações, Documentos Perdidos (agora salva e tem busca), Auxílios (novo) e Protocolos (novo, consulta o andamento).
- **Painel da Defesa Civil** (`painel.html`) para a jornada do servidor público: muda o status das ocorrências e dos pedidos e atualiza as vagas dos abrigos.
- **Boas práticas:** `node_modules` saiu do Git (`.gitignore`), estilos soltos do HTML foram para o `style.css`, o JS foi separado por tela, há testes automáticos (`npm test`) e medidas de segurança (SQL com parâmetros, proteção contra XSS e chave do painel em variável de ambiente).
- **Documentação:** `README.md` e `docs/ARQUITETURA.md` (arquitetura, diagrama do banco, lista de endpoints e jornadas).

---

## Passo 1 – Rodar e testar (URGENTE, antes de 27/11)

> Os scripts SQL já foram validados. A API e as telas ainda precisam passar pelo teste completo abaixo antes da entrega.

1. Instale o **Node.js LTS 24** (mínimo 22.13) em https://nodejs.org. Confira com `node --version`.
2. No terminal:
   ```bash
   cd backend
   npm install
   npm test
   ```
   Todos os testes precisam passar (aparece `pass 6`, `fail 0`). Se algum falhar, corrija antes de seguir.
3. Ligue o servidor com a chave do painel:
   ```bash
   # PowerShell
   $env:CHAVE_SERVIDOR="defesa-civil-demo"; npm start
   # Linux/Mac/WSL
   CHAVE_SERVIDOR="defesa-civil-demo" npm start
   ```
4. Abra **http://localhost:3000** e teste cada tela:
   - [ ] Início mostra o alerta laranja (vindo do banco)
   - [ ] Registrar Risco → recebe protocolo `OC-...`
   - [ ] Protocolos → consulta esse protocolo
   - [ ] Painel (botão "Defesa Civil") → entra com a chave → muda o status → consulta de novo em Protocolos e vê a mudança
   - [ ] Abrigos → 3 abrigos; "Traçar Rota" abre o Google Maps
   - [ ] Painel → muda as vagas de um abrigo → Abrigos mostra o valor novo
   - [ ] Preciso de Ajuda → protocolo `AJ-...` → aparece no Painel
   - [ ] Documentos → cadastra um → busca pelo nome
   - [ ] Doações, Auxílios e Mapa carregam (no Mapa, registre um risco usando "Usar Localização Atual" para aparecer o ponto vermelho)
   - [ ] Teste também no celular (modo responsivo do navegador, F12)
5. Se o Node avisar `ExperimentalWarning: SQLite`, pode ignorar: é só um aviso.

## Passo 2 – Enviar ao GitHub

Depois do passo 1, enviar as mudanças:

```bash
git add -A
git commit -m "feat: banco SQLite com scripts SQL, API REST completa, todas as telas integradas, painel da Defesa Civil, testes e documentação"
git push
```

> O repositório está no GitHub de `leonardocamara026`. Quem fizer o push precisa ter permissão de escrita.

## Passo 3 – Repositório e equipe (critério do Checkpoint 1)

- [ ] Confirmar que os **5 integrantes** estão como colaboradores no GitHub (Settings → Collaborators).
- [ ] **Cada integrante fazer commits** com o próprio usuário. O professor vê quem contribuiu, e o histórico atual tem poucos commits e mensagens como "primeira alteração".
- [ ] Definir e registrar no README os **papéis técnicos** sugeridos no edital:

  | Papel | Integrante | Responsável por |
  |---|---|---|
  | Líder Técnico | ... | Arquitetura, revisão, pitch técnico |
  | Front-end | ... | `frontend/` |
  | Back-end | ... | `backend/src/` |
  | DBA | ... | `backend/database/`, modelo de dados |
  | QA/Testes | ... | `backend/tests/`, checklist do passo 1 |

- [ ] (Recomendado) Daqui em diante, trabalhar com *branches* e *Pull Requests*: conta em "Qualidade do Código e Boas Práticas".

## Passo 4 – Conferir a aderência à AV1 (3,0 pts)

O edital exige "a aplicação **exata** que foi prototipada na AV1".

- [ ] Abrir o protótipo da AV1 (Figma etc.) e comparar tela por tela com o app.
- [ ] Se a AV1 tinha algo que não está aqui (ex.: login de cidadão, foto da ocorrência, notificações), anotar e implementar ou justificar no pitch.
- [ ] O botão do menu "Registrar Risco" tem ícone de câmera. Se a AV1 previa **envio de foto**, essa é a principal lacuna. Sugestão: campo `<input type="file">` e o pacote `multer` no backend.
- [ ] Ajustar cores e textos para ficarem iguais ao protótipo.

## Passo 5 – Dados reais

O `seed.sql` tem dados **ilustrativos**:

- [ ] Confirmar com fontes oficiais (site da Prefeitura/Defesa Civil do Recife) os endereços dos abrigos e pontos de doação.
- [ ] Os auxílios estão marcados como "(exemplo)": trocar pelos nomes e regras reais ou manter o aviso.
- [ ] Ajustar latitude e longitude dos abrigos (pegue no Google Maps: clique com o botão direito no local).
- [ ] Depois de editar o `seed.sql`, rode `npm run db:reset` e `npm start` para recriar o banco.

## Passo 6 – Documentação técnica (entregável obrigatório)

- [ ] Copiar o conteúdo de `docs/ARQUITETURA.md` para o **Template de Documentação oficial** da disciplina (seção Arquitetura da Solução).
- [ ] Gerar as imagens dos diagramas: cole os blocos `mermaid` em https://mermaid.live e exporte como PNG.
- [ ] Incluir prints das telas e o link do repositório.
- [ ] Preencher nomes e papéis da equipe.

## Passo 7 – Pitch e demonstração (2,0 pts)

Roteiro sugerido (5 a 7 minutos):

1. **Problema** (30 s): deslizamentos em encostas do Recife e a dificuldade de comunicar risco e achar abrigo.
2. **Solução** (30 s): o EncostaSegura e os dois públicos (cidadão e Defesa Civil).
3. **Demo ao vivo** (3 min), seguindo esta ordem, que conta uma história:
   registrar risco → consultar protocolo → Defesa Civil muda o status no painel → cidadão vê "Vistoriada" → abrigos com vagas → rota no mapa.
4. **Arquitetura** (1 min): diagrama de 3 camadas, por que Express e SQLite, segurança (SQL com parâmetros, chave em variável de ambiente, protocolos aleatórios).
5. **Banco de dados** (30 s): mostrar o `schema.sql` e as restrições `CHECK`.
6. **Próximos passos** (30 s): login, fotos, PostgreSQL, notificações por SMS/WhatsApp, integração com a API de alertas da APAC.

Preparação:

- [ ] Ensaiar a demo pelo menos 2 vezes **no computador da apresentação**.
- [ ] Antes de apresentar, rodar `npm run db:reset` para começar com dados limpos.
- [ ] **Plano B:** gravar um vídeo da demo funcionando, para o caso de faltar internet ou dar problema no PC. O Mapa e os ícones precisam de internet; o resto funciona offline.
- [ ] Cada integrante deve saber explicar a sua parte: o critério avalia a "segurança da equipe nas tecnologias".
- [ ] Perguntas prováveis do professor: "por que SQLite?", "como evitam SQL Injection?", "como o front fala com o back?", "o que acontece se mandar dado inválido?" (mostre `npm test`).

## Passo 8 – Melhorias opcionais (se sobrar tempo)

Em ordem de impacto na nota:

1. **Foto na ocorrência** (se estava na AV1).
2. **Deploy online** (ex.: Render ou Railway) para mostrar o app no celular do professor. Atenção: nesses serviços gratuitos, o arquivo SQLite pode ser apagado ao reiniciar; para produção, use PostgreSQL.
3. **Login de cidadão** para ver "meus protocolos" sem precisar anotar o código.
4. **Mais testes** (ex.: vagas acima da capacidade devem dar erro 400).
5. **Linter** (ESLint + Prettier) para padronizar o código.

---

## Checklist final de entrega (01 a 08/12)

- [ ] Link do repositório GitHub com o código final e os 5 membros
- [ ] Scripts `schema.sql` e `seed.sql` no repositório
- [ ] Template de Documentação atualizado (Arquitetura)
- [ ] `npm test` passando
- [ ] App rodando ao vivo + vídeo de backup
- [ ] Pitch ensaiado, com cada membro falando da sua parte
