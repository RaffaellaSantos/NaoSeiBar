# Rastreabilidade — Testes de Interface (Cypress)

Liga cada teste automatizado de interface ao caso de teste manual do Plano de Teste (Entrega 1) que ele implementa, ou ao requisito, quando o caso é novo. A coluna **Bug** aponta o registro do Bug Report relacionado ao cenário.

- **Código dos testes:** [`nao-sei-bar-frontend/cypress/e2e`](../nao-sei-bar-frontend/cypress/e2e)
- **Última execução:** 09/12/2026, Cypress 16.5.1 (Electron, headless)
- **Técnicas:** PE = Particionamento de Equivalência · AVL = Análise de Valor-Limite · TD = Tabela de Decisão

---

## 1. Suíte principal — fluxos críticos (`npm run test:e2e`)

Resultado da última execução: **25 de 25 testes passaram** ([relatório HTML](../nao-sei-bar-frontend/cypress/reports/fluxos/index.html) · [log](../nao-sei-bar-frontend/cypress/reports/fluxos/execucao.log)).

### Fluxo 1 — Autenticação · [`01-autenticacao.cy.js`](../nao-sei-bar-frontend/cypress/e2e/fluxos/01-autenticacao.cy.js)

| # | Teste automatizado | Caso manual | Requisito | Técnica | Cenário | Bug | Resultado |
| :-: | :--- | :--- | :--- | :-: | :-: | :-: | :-: |
| 1 | Autoriza o acesso com CPF cadastrado, senha correta e conta ativa | CT01 (válido), CT02-R1 | RF02 | PE / TD | Positivo | — | Passou |
| 2 | Nega o acesso com CPF não cadastrado | CT01-V1, CT02-R4 | RF02 | PE / TD | Negativo | BUG001 ¹ | Passou |
| 3 | Nega o acesso com CPF cadastrado e senha incorreta | CT01-V2, CT02-R3 | RF02 | PE / TD | Negativo | BUG002 ¹ | Passou |
| 4 | Nega o acesso a funcionário com conta inativa, mesmo com a senha correta | CT02-R2 | RF02 | TD | Negativo | BUG004 (Fechado) | Passou |
| 5 | Não autoriza o acesso com CPF e senha vazios | CT01-V3 | RF02 | PE | Negativo | BUG003 ¹ | Passou |
| 6 | O botão Sair encerra a navegação e volta à tela de login | Novo | RF04 | — | Positivo | — | Passou |

### Fluxo 2 — Cadastro de produto · [`02-cadastro-produto.cy.js`](../nao-sei-bar-frontend/cypress/e2e/fluxos/02-cadastro-produto.cy.js)

| # | Teste automatizado | Caso manual | Requisito | Técnica | Cenário | Bug | Resultado |
| :-: | :--- | :--- | :--- | :-: | :-: | :-: | :-: |
| 7 | Cadastra o produto com todos os campos preenchidos corretamente | CT06 (válido), CT07 (variação válida) | RF05 | PE | Positivo | BUG005 ¹ | Passou |
| 8 | Não cadastra o produto com o nome vazio | CT06-V1 | RF05 | PE | Negativo | BUG006 ¹ | Passou |
| 9 | Não cadastra o produto com o valor sem preenchimento | CT06-V2 | RF05 | PE | Negativo | BUG006 ¹ | Passou |
| 10 | Não cadastra o produto com a marca vazia | CT06-V3 | RF05 | PE | Negativo | BUG006 ¹ | Passou |
| 11 | Não cadastra novamente um produto que já existe | CT07 (variação inválida) | RF05 | PE | Negativo | BUG007 (Fechado) | Passou |
| 12 | Quantidade = −1 é rejeitada | CT08 | RF05 | AVL | Negativo | — | Passou |
| 13 | Quantidade = 0 é rejeitada | CT08 | RF05 | AVL | Negativo | — | Passou |
| 14 | Quantidade = 1 (limite) é aceita | CT08 | RF05 | AVL | Positivo | — | Passou |
| 15 | Quantidade = 2 é aceita | CT08 | RF05 | AVL | Positivo | — | Passou |
| 16 | Valor = −1 é rejeitado | CT08 | RF05 | AVL | Negativo | BUG008 (Fechado) | Passou |
| 17 | Valor = 0 é rejeitado | CT08 | RF05 | AVL | Negativo | BUG008 (Fechado) | Passou |
| 18 | Valor = 1 (limite exclusivo) é rejeitado ² | CT08 | RF05 | AVL | Negativo | BUG008 (Fechado) | Passou |
| 19 | Valor = 2 é aceito | CT08 | RF05 | AVL | Positivo | BUG008 (Fechado) | Passou |
| 20 | Validade no dia anterior é rejeitada ³ | CT09 | RF05 | AVL | Negativo | BUG009 (Fechado) | Passou |
| 21 | Validade no dia atual é rejeitada ³ | CT09 | RF05 | AVL | Negativo | BUG009 (Fechado) | Passou |
| 22 | Validade no dia posterior é aceita ³ | CT09 | RF05 | AVL | Positivo | BUG009 (Fechado) | Passou |

### Fluxo 3 — Consulta de produtos · [`03-consulta-produtos.cy.js`](../nao-sei-bar-frontend/cypress/e2e/fluxos/03-consulta-produtos.cy.js)

| # | Teste automatizado | Caso manual | Requisito | Técnica | Cenário | Bug | Resultado |
| :-: | :--- | :--- | :--- | :-: | :-: | :-: | :-: |
| 23 | Lista cada produto retornado pela API com ID, nome, tipo e quantidade | CT21 (cenário principal) | RF07, RF18 | PE | Positivo | — | Passou |
| 24 | Expande a linha e exibe o detalhe do lote do produto | Novo | RF07 | — | Positivo | — | Passou |
| 25 | Com a API sem produtos, exibe a tabela vazia sem erro (stub) | CT21-V3 (variação inválida 1) ⁴ | RF18 | PE | Negativo | — | Passou |

---

## 2. Suíte de defeitos conhecidos (`npm run test:e2e:bugs`)

Cada teste verifica o comportamento **esperado** pelo Plano de Teste num ponto onde o bug está **aberto**. Enquanto o defeito existir, o teste falha: a falha é a evidência do bug. Quando o bug for corrigido, o teste passa e pode ir para a suíte principal como teste de regressão.

Resultado da última execução: **9 testes, 9 falhas esperadas** ([relatório HTML com capturas de tela](../nao-sei-bar-frontend/cypress/reports/bugs-abertos/index.html) · [log](../nao-sei-bar-frontend/cypress/reports/bugs-abertos/execucao.log)).

Arquivo: [`bugs-abertos/defeitos-conhecidos.cy.js`](../nao-sei-bar-frontend/cypress/e2e/bugs-abertos/defeitos-conhecidos.cy.js)

| # | Teste automatizado | Caso manual | Requisito | Bug | Resultado | Motivo da falha (comportamento atual) |
| :-: | :--- | :--- | :--- | :-: | :-: | :--- |
| B1 | CPF não cadastrado exibe "Usuário não cadastrado." | CT01-V1 | RF02 | BUG001 | Falhou | A tela exibe apenas o alerta genérico "Falha no login". |
| B2 | Senha incorreta exibe "Login inválido" | CT01-V2 | RF02 | BUG002 | Falhou | A tela exibe apenas o alerta genérico "Falha no login". |
| B3 | Campos vazios não enviam o formulário e sinalizam os campos obrigatórios | CT01-V3 | RF02 | BUG003 | Falhou | O formulário é enviado à API e a mensagem é "Falha no login". |
| B4 | Após cadastro válido, exibe "Produto cadastrado" e fecha o modal | CT06 | RF05 | BUG005 | Falhou | O produto é gravado, mas não há mensagem e o modal continua aberto. |
| B5 | Campo obrigatório vazio exibe "Ainda há campos obrigatórios para serem preenchidos." | CT06-V1 | RF05 | BUG006 | Falhou | A API responde 400, mas a tela não exibe mensagem. |
| B6 | A busca por nome exibe apenas os produtos correspondentes | CT10 (variação válida) | RF07 | BUG010 | Falhou | O campo de busca não filtra a tabela. |
| B7 | Busca sem correspondência não exibe produtos | CT10 (variação inválida) | RF07 | BUG010 | Falhou | O campo de busca não filtra a tabela. |
| B8 | Produto recém-cadastrado aparece na listagem, mesmo com mais de 10 produtos | Novo | RF07 | NOVO-01 ⁵ | Falhou | A tela pede só a 1ª página da API (10 itens) e não tem paginação. |
| B9 | Com a API fora do ar, a tela de produtos continua utilizável (stub) | Novo | RF07 | NOVO-02 ⁵ | Falhou | A lista vira `undefined` e a página quebra: a tabela e o botão somem. |

---

## 3. Observações

1. **Mensagens em suíte separada.** Nesses cenários, a suíte principal verifica o que já funciona: o acesso é negado, ou o produto não é gravado, conferindo a resposta da API e a base. A mensagem esperada pelo Plano de Teste é verificada na suíte de defeitos conhecidos (B1 a B5).
2. **Divergência no limite do valor (CT08).** O Plano de Teste aceita valor ≥ 1. A regra implementada após o fechamento do BUG008 é valor > 1, e a API rejeita valor = 1. O teste 18 segue a regra implementada. A divergência deve ser resolvida pelo time e o Plano de Teste ou o código atualizado.
3. **Datas em UTC (CT09).** A API compara a validade com `DateTime.UtcNow` (DEF-11 no [relatório de qualidade](relatorio-qualidade.md)). Os testes calculam "hoje" em UTC para que o resultado não dependa do horário da execução: em Manaus, entre 20h e 0h, a data UTC já é o dia seguinte.
4. **Estoque vazio (CT21-V3).** O Plano de Teste espera a mensagem "nenhum produto cadastrado". A tela não tem essa mensagem: o teste confere só que a tabela vazia é exibida sem erro.
5. **Defeitos novos.** NOVO-01 e NOVO-02 foram encontrados pela automação e ainda não estão no Bug Report.

### Casos manuais sem teste de interface

| Casos | Motivo |
| :--- | :--- |
| CT03, CT04 (recuperação de senha) | Funcionalidade não implementada no sistema. |
| CT05 (logout por inatividade) | Funcionalidade não implementada: o sistema não mantém sessão. |
| CT11 a CT20, CT22 a CT31 | Módulos sem tela no frontend (fornecedores, clientes, relatórios). |
