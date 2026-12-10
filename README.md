# Não Sei Bar — NSB API

[![Testes Backend](https://github.com/RaffaellaSantos/NaoSeiBar/actions/workflows/backend-tests.yml/badge.svg)](https://github.com/RaffaellaSantos/NaoSeiBar/actions/workflows/backend-tests.yml)

API RESTful desenvolvida para o gerenciamento operacional do **Não Sei Bar (NSB)**, contemplando o controle de funcionários, autenticação de usuários por status de ativação e gerenciamento completo (CRUD) do estoque de bebidas e produtos.

O repositório também traz o **frontend web** em Next.js ([`nao-sei-bar-frontend`](nao-sei-bar-frontend)), com as telas de login, consulta e cadastro de produtos, testado com **Cypress**.

---

## Índice

- [Sobre o Projeto](#sobre-o-projeto)
- [Visão Geral dos Testes](#visão-geral-dos-testes)
- [Funcionalidades e Regras de Negócio](#funcionalidades-e-regras-de-negócio)
- [Documentação dos Endpoints](#documentação-dos-endpoints)
- [Testes Automatizados no Insomnia (NSB API)](#testes-automatizados-no-insomnia-nsb-api)
  - [Variáveis de Ambiente](#variáveis-de-ambiente)
  - [Automação e Geração de Massa de Dados](#automação-e-geração-de-massa-de-dados)
  - [Cenários de Teste Implementados](#cenários-de-teste-implementados)
  - [Como Executar os Testes](#como-executar-os-testes)
- [Testes de Interface (Cypress)](#testes-de-interface-cypress)
- [Testes Unitários e Qualidade](#testes-unitários-e-qualidade)
- [Como Executar o Projeto Localmente](#como-executar-o-projeto-localmente)

---

## Sobre o Projeto

A **NSB API** centraliza as operações internas de um bar, dividindo-se em três módulos principais:

1. **Gestão de Funcionários:** Cadastro e consulta de colaboradores por CPF, com definição de cargo, carga horária, salário e status contratual.
2. **Autenticação e Login:** Validação de credenciais (`Cpf` e `Senha`) com bloqueio automático para colaboradores inativos.
3. **Gestão de Estoque (Gestor):** Cadastro, listagem com filtro por categoria, consulta individual, edição e exclusão de produtos, garantindo integridade contra duplicidades e valores fora de faixa.

| Pasta | Conteúdo |
| :--- | :--- |
| [`nao-sei-bar-backend/NSB-API`](nao-sei-bar-backend/NSB-API) | API em ASP.NET Core (.NET 10) com MySQL |
| [`nao-sei-bar-backend/NSB-API.Tests`](nao-sei-bar-backend/NSB-API.Tests) | Testes unitários do backend |
| [`nao-sei-bar-frontend`](nao-sei-bar-frontend) | Frontend em Next.js e testes de interface (Cypress) |
| [`docs`](docs) | Relatório de qualidade e rastreabilidade dos testes de interface |

---

## Visão Geral dos Testes

O projeto é testado em três camadas:

| Camada | Ferramenta | O que cobre | Onde roda | Detalhes |
| :--- | :--- | :--- | :--- | :--- |
| Unitária | xUnit, Moq, EF Core InMemory | Serviços, controllers, validador e DTOs do backend (106 testes) | Local e GitHub Actions | [Testes Unitários e Qualidade](#testes-unitários-e-qualidade) |
| API (integração) | Insomnia | 13 cenários de ponta a ponta na API, com MySQL | Local | [Testes Automatizados no Insomnia](#testes-automatizados-no-insomnia-nsb-api) |
| Interface (E2E) | Cypress 16 | 3 fluxos críticos pela tela (25 testes) e regressão dos bugs corrigidos (9 testes), com API e MySQL reais | Local | [Testes de Interface (Cypress)](#testes-de-interface-cypress) |

---

## Funcionalidades e Regras de Negócio

### 1. Funcionários e Controle de Acesso
- **Cargos suportados (`Funcao`):**
  - `Atendente`
  - `RH`
  - `Financeiro`
  - `GestorDeEstoque`
- **Geração de Senha:** Ao cadastrar um funcionário, a API retorna os dados registrados juntamente com a senha gerada (`senha`) para acesso ao sistema.
- **Bloqueio por Status:** Apenas funcionários com `Status = true` (ativos) conseguem realizar login (`200 OK`). Funcionários inativos (`Status = false`) ou com senha incorreta recebem `401 Unauthorized`.

### 2. Produtos e Estoque
- **Categorias suportadas (`Tipo`):**
  - `Cerveja`, `Cachaca`, `Vinho`, `Vodka`, `Gin`, `Rum`, `Whisky`, `NaoAlcoolico`
- **Prevenção de Duplicidade:** Não é permitido cadastrar dois produtos com o mesmo `Nome` e mesma `Marca` (retorna `409 Conflict`).
- **Validação de Limites:** Campos numéricos como `ValorVenda` e `Quantidade` passam por validação de intervalo mínimo e máximo (valores fora do limite retornam `400 Bad Request`).

---

## Documentação dos Endpoints

Todas as requisições de envio de dados (`POST` e `PUT`) utilizam o formato `multipart/form-data`.

### Módulo de Funcionários e Autenticação

| Método | Endpoint | Descrição | Parâmetros / Corpo (`multipart/form-data`) | Respostas Esperadas |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/CadastrarFuncionario` | Cadastra um novo funcionário | `Cpf`, `Nome`, `DataNascimento`, `Funcao`, `Salario`, `Status`, `DataContratacao`, `CargaHorario`, `Telefone` | `200 OK` |
| `GET` | `/ListarFuncionarioPorCpf/{cpf}` | Busca dados de um funcionário pelo CPF | *Path param:* `cpf` | `200 OK` / `404 Not Found` |
| `POST` | `/api/Login/login` | Autentica um funcionário no sistema | `Cpf`, `Senha` | `200 OK` / `401 Unauthorized` |

### Módulo de Produtos (`Gestor`)

| Método | Endpoint | Descrição | Parâmetros / Corpo (`multipart/form-data`) | Respostas Esperadas |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/Gestor/CadastrarProduto` | Cadastra um novo produto no estoque | `Nome`, `Tipo`, `ValorVenda`, `Marca`, `Quantidade`, `Validade` | `200 OK` / `400 Bad Request` / `409 Conflict` |
| `GET` | `/api/Gestor/ListarProdutos` | Lista todos os produtos cadastrados | *Query param (opcional):* `filtroTipo` | `200 OK` |
| `GET` | `/api/Gestor/ListarProduto/{id}` | Consulta um produto específico pelo ID | *Path param:* `id` | `200 OK` / `404 Not Found` |
| `PUT` | `/api/Gestor/AlterarProduto/{id}` | Atualiza os dados de um produto existente | *Path param:* `id`<br>*Form:* `Nome`, `Tipo`, `ValorVenda`, `Marca`, `Quantidade`, `Validade` | `200 OK` / `404 Not Found` |
| `DELETE` | `/api/Gestor/DeletarProduto/{id}` | Remove um produto do estoque | *Path param:* `id` | `200 OK` / `404 Not Found` |

---

## Testes Automatizados no Insomnia (NSB API)

O projeto conta com uma suíte completa de testes automatizados de integração e contrato construída no **Insomnia** (`schema_version: "5.1"` — coleção **NSB API**), cobrindo fluxos de sucesso, persistência de estado entre requisições e cenários de erro.

### Variáveis de Ambiente

A coleção utiliza variáveis dinâmicas de ambiente (`{{ _.variavel }}`) para encadear requisições automaticamente sem necessidade de edição manual:

| Variável | Escopo / Uso |
| :--- | :--- |
| `baseUrl` | URL base da API em execução (ex.: `http://localhost:5000` ou `https://localhost:7001`) |
| `cpf` / `userCpf` | CPF válido gerado no pré-request e reutilizado nas consultas e no login |
| `username` / `userRole` / `userStatus` / `password` | Dados extraídos da resposta de cadastro/consulta do funcionário para validação de login |
| `productId` / `productName` / `productCompany` | Identificador, nome e marca capturados nas respostas para consulta, alteração, teste de duplicidade e exclusão |
| `productType` / `productCost` / `productQuantity` | Valores gerados dinamicamente antes do cadastro ou atualização de produtos |

### Automação e Geração de Massa de Dados

- **Pre-request Scripts em JavaScript:**
  - **Gerador de CPF Válido:** Calcula os 9 dígitos base e os 2 dígitos verificadores conforme a regra do módulo 11, garantindo aprovação em validações de documento.
  - **Sorteio de Domínio:** Seleciona aleatoriamente cargos (`Atendente`, `RH`, `Financeiro`, `GestorDeEstoque`), categorias de bebidas, salários (`1500` a `15000`), carga horária (`6` a `40`), preços (`6` a `100`) e quantidades (`10` a `100`).
  - **Tags Faker do Insomnia:** Geração dinâmica de nomes (`randomFullName`), produtos (`randomProductName`), marcas (`randomCompanyName`), telefones (`randomPhoneNumber`) e datas (`randomDatePast`, `randomDateRecent`, `randomDateFuture`).
- **After-response Scripts (Asserções Chai):**
  - Verificação automatizada de códigos HTTP (`200`, `400`, `401`, `404`, `409`), integridade de campos retornados (`expect(...).to.equal(...)`) e confirmação de mutações após operações `PUT` (`expect(...).to.not.equal(...)`).

### Cenários de Teste Implementados

#### Fluxo de Funcionários e Autenticação

| # | Requisição | Método e Rota | Validação Automatizada (`insomnia.test`) | Status Esperado |
| :--- | :--- | :--- | :--- | :--- |
| 1 | **Cadastrar Funcionario** | `POST /CadastrarFuncionario` | Verifica criação com sucesso e armazena `userCpf`, `username`, `userRole` e `password` no ambiente. | `200 OK` |
| 2 | **Listar Funcionario Por CPF** | `GET /ListarFuncionarioPorCpf/{{ _.userCpf }}` | Confirma que `cpf`, `nome` e `funcao` retornados correspondem aos cadastrados e salva `userStatus`. | `200 OK` |
| 3 | **Login** | `POST /api/Login/login` | Verifica comportamento condicional: exige `401` se `userStatus === false` ou `200` se o funcionário estiver ativo. | `200 OK` ou `401` |
| 4 | **Login (Error 401)** | `POST /api/Login/login` | Envia CPF válido com senha aleatória inválida (`randomInt`) para validar rejeição de acesso. | `401 Unauthorized` |

#### Fluxo de Produtos (CRUD e Regras de Negócio)

| # | Requisição | Método e Rota | Validação Automatizada (`insomnia.test`) | Status Esperado |
| :--- | :--- | :--- | :--- | :--- |
| 5 | **Cadastrar Produto** | `POST /api/Gestor/CadastrarProduto` | Valida cadastro com dados aleatórios e salva `productName`. | `200 OK` |
| 6 | **Cadastrar Produto (Mesmo Produto)** | `POST /api/Gestor/CadastrarProduto` | Reenvia `productName` e `productCompany` já existentes para validar bloqueio de duplicidade. | `409 Conflict` |
| 7 | **Cadastrar Produto (Valor fora do limite)** | `POST /api/Gestor/CadastrarProduto` | Testa envio de valores numéricos fora da faixa permitida pela regra de negócio. | `400 Bad Request` |
| 8 | **Listar Produtos** | `GET /api/Gestor/ListarProdutos` | Seleciona um item aleatório de `items` e salva `productId`, `productName` e `productCompany`. | `200 OK` |
| 9 | **Listar Produto** | `GET /api/Gestor/ListarProduto/{{ _.productId }}` | Confirma que `id`, `nome` e `marca` retornados batem exatamente com o item selecionado. | `200 OK` |
| 10 | **Alterar Produto** | `PUT /api/Gestor/AlterarProduto/{{ _.productId }}` | Atualiza o produto selecionado com novos dados gerados dinamicamente. | `200 OK` |
| 11 | **Listar Produto (Mudanças)** | `GET /api/Gestor/ListarProduto/{{ _.productId }}` | Garante que o `id` permanece o mesmo, mas `nome` e `marca` foram efetivamente modificados. | `200 OK` |
| 12 | **Deletar Produto** | `DELETE /api/Gestor/DeletarProduto/{{ _.productId }}` | Exclui o produto identificado por `productId`. | `200 OK` |
| 13 | **Listar Produto (Error 404)** | `GET /api/Gestor/ListarProduto/{{ _.productId }}` | Consulta o `productId` recém-excluído para garantir que não existe mais na base. | `404 Not Found` |

### Como Executar os Testes

1. Abra o **Insomnia** e clique em **Import** (ou `Ctrl + O` / `Cmd + O`).
2. Importe o arquivo da coleção **NSB API** (`collection.insomnia.rest/5.0`).
3. Configure a variável `baseUrl` no ambiente ativo apontando para o endereço local da API (ex.: `http://localhost:5000`).
4. Utilize o **Collection Runner** (ou execute na ordem lógica abaixo) para que as variáveis encadeadas sejam preenchidas automaticamente:
   1. `Cadastrar Funcionario` → `Listar Funcionario Por CPF` → `Login` → `Login (Error 401)`
   2. `Cadastrar Produto` → `Cadastrar Produto (Valor fora do limite)` → `Listar Produtos` → `Cadastrar Produto (Mesmo Produto)` → `Listar Produto` → `Alterar Produto` → `Listar Produto (Mudanças)` → `Deletar Produto` → `Listar Produto (Error 404)`

---

## Testes de Interface (Cypress)

Suíte de testes funcionais de interface (E2E) escrita com **Cypress 16**. Fica em [`nao-sei-bar-frontend/cypress`](nao-sei-bar-frontend/cypress) e cobre os três fluxos críticos que o frontend oferece. Os testes usam o sistema real: a tela no navegador, a API e o banco.

| Fluxo crítico | Arquivo | Testes | Casos manuais |
| :--- | :--- | :---: | :--- |
| 1. Autenticação (login, conta inativa, sair) | [`fluxos/01-autenticacao.cy.js`](nao-sei-bar-frontend/cypress/e2e/fluxos/01-autenticacao.cy.js) | 6 | CT01, CT02 |
| 2. Cadastro de produto | [`fluxos/02-cadastro-produto.cy.js`](nao-sei-bar-frontend/cypress/e2e/fluxos/02-cadastro-produto.cy.js) | 16 | CT06, CT07, CT08, CT09 |
| 3. Consulta de produtos | [`fluxos/03-consulta-produtos.cy.js`](nao-sei-bar-frontend/cypress/e2e/fluxos/03-consulta-produtos.cy.js) | 3 | CT21, RF07 |
| Defeitos conhecidos (bugs corrigidos) | [`bugs-abertos/defeitos-conhecidos.cy.js`](nao-sei-bar-frontend/cypress/e2e/bugs-abertos/defeitos-conhecidos.cy.js) | 9 | CT01, CT06, CT10, RF07 |

A suíte principal (fluxos) deve passar inteira. A suíte de **defeitos conhecidos** verifica o comportamento esperado pelo Plano de Teste nos pontos que tinham bug aberto no Bug Report (BUG001, BUG002, BUG003, BUG005, BUG006 e BUG010) ou defeito encontrado pela automação (NOVO-01 e NOVO-02). Ela falhava enquanto os bugs existiam: cada falha era a evidência de um defeito. Com a correção no frontend, a suíte passa e serve de teste de regressão.

### Pré-requisitos

- **Node.js 20+** e npm (testado com Node 24 e npm 11)
- **Docker** (MySQL) e **.NET SDK 10** com a ferramenta `dotnet-ef` (`dotnet tool install --global dotnet-ef`)
- API e frontend em execução, conforme os passos abaixo

### Instalação

```bash
cd nao-sei-bar-frontend
npm ci
npx cypress install   # baixa o binário do Cypress: o npm 11 não executa o postinstall do pacote
```

### Execução

Use três terminais, a partir da raiz do repositório:

```bash
# Terminal 1 — banco e API (http://localhost:5105)
cd nao-sei-bar-backend/NSB-API
docker compose up -d
dotnet ef database update
dotnet run --launch-profile http

# Terminal 2 — frontend (http://localhost:3000)
cd nao-sei-bar-frontend
npm run dev

# Terminal 3 — testes
cd nao-sei-bar-frontend
npm run test:e2e        # suíte principal: 3 fluxos críticos (25 testes)
npm run test:e2e:bugs   # defeitos conhecidos (9 testes; regressão dos bugs corrigidos)
npm run cy:open         # modo interativo (opcional)
```

Os testes criam a própria massa de dados pela API: funcionários com CPF válido gerado na hora e produtos com nome único. Assim, não dependem de dados pré-existentes nem da ordem de execução. Os produtos criados são excluídos ao fim de cada teste. Os funcionários permanecem na base, porque a API não tem endpoint de exclusão.

Para usar outros endereços, defina as variáveis `CYPRESS_BASE_URL` (frontend) e `NSB_API_URL` (API usada pelos testes) antes do comando. Ao subir o frontend, defina também `NEXT_PUBLIC_API_URL` com a mesma URL da API.

### Boas práticas aplicadas

- **Seletores estáveis:** atributos `data-cy` adicionados aos elementos da tela, sem depender de classes CSS ou textos.
- **Sem esperas fixas:** o teste aguarda as requisições reais com `cy.intercept` e `cy.wait('@alias')`. As asserções usam a nova tentativa automática do Cypress.
- **Asserções em três níveis:** o que a tela mostra, o status e o corpo da resposta da API, e a confirmação, via API, de que o produto foi ou não gravado.
- **Cenários negativos:** credenciais inválidas, conta inativa, campos obrigatórios vazios, produto duplicado e valores fora dos limites (Análise de Valor-Limite).
- **Stubs pontuais:** só em dois cenários impossíveis de reproduzir com a base real, o estoque vazio e a API fora do ar.

### Evidência de execução

Última execução: 09/12/2026, Cypress 16.5.1, Electron headless.

| Suíte | Resultado | Relatório HTML (mochawesome) | Log do console |
| :--- | :--- | :--- | :--- |
| Fluxos críticos | **25 de 25 passaram** | [`reports/fluxos/index.html`](nao-sei-bar-frontend/cypress/reports/fluxos/index.html) | [`execucao.log`](nao-sei-bar-frontend/cypress/reports/fluxos/execucao.log) |
| Defeitos conhecidos | **9 de 9 passaram** (bugs corrigidos) | [`reports/bugs-abertos/index.html`](nao-sei-bar-frontend/cypress/reports/bugs-abertos/index.html) | [`execucao.log`](nao-sei-bar-frontend/cypress/reports/bugs-abertos/execucao.log) |

Os relatórios são regenerados a cada execução. O relatório HTML traz o resultado de cada teste e as capturas de tela das falhas.

### Rastreabilidade

A tabela que liga cada teste ao caso de teste manual (Entrega 1), ao requisito e ao bug está em [docs/rastreabilidade-testes-ui.md](docs/rastreabilidade-testes-ui.md).

---

## Testes Unitários e Qualidade

Além da coleção do Insomnia e dos [testes de interface com Cypress](#testes-de-interface-cypress), o backend possui uma suíte de **testes unitários** (`nao-sei-bar-backend/NSB-API.Tests`) com xUnit, Moq e EF Core InMemory, que roda sem banco de dados:

```bash
cd nao-sei-bar-backend
dotnet test NSB-API.Tests/NSB-API.Tests.csproj
```

| Métrica | Resultado |
| :--- | :---: |
| Testes unitários | 106 |
| Cobertura de linhas / ramos | 96,7% / 100% |
| Score de mutação (Stryker.NET) | 98,90% |

O pipeline do GitHub Actions executa a suíte, a cobertura e o teste de mutação a cada push e pull request. Os testes do Insomnia e do Cypress ainda não rodam no CI: dependem da API e do MySQL (e, no Cypress, também do frontend) em execução, e são executados localmente.

- Como executar, estrutura e uso de mocks: [NSB-API.Tests/README.md](nao-sei-bar-backend/NSB-API.Tests/README.md)
- Métricas, TDD, defeitos e análise crítica: [docs/relatorio-qualidade.md](docs/relatorio-qualidade.md)

---

## Como Executar o Projeto Localmente

1. **Clone o repositório:**
   ```bash
   git clone [https://github.com/RaffaellaSantos/NaoSeiBar.git](https://github.com/RaffaellaSantos/NaoSeiBar.git)
   cd NaoSeiBar
   ```

2. **Suba o banco de dados (MySQL no Docker, porta 3307):**
   ```bash
   cd nao-sei-bar-backend/NSB-API
   docker compose up -d
   ```
   - Para usar outro banco, ajuste a string de conexão no arquivo `appsettings.json` (ou `appsettings.Development.json`) de acordo com o seu ambiente local.

3. **Aplique as migrations no banco de dados** (na pasta `nao-sei-bar-backend/NSB-API`):
   ```bash
   dotnet ef database update
   ```

4. **Inicie a API** (http://localhost:5105):
   ```bash
   dotnet run --launch-profile http
   ```

5. **Inicie o frontend** (http://localhost:3000), em outro terminal:
   ```bash
   cd nao-sei-bar-frontend
   npm ci
   npm run dev
   ```

6. **Valide a aplicação:**
   - **API:** acesse a documentação interativa (Swagger, se habilitado) ou execute a suíte **NSB API** no Insomnia.
   - **Interface:** com a API e o frontend no ar, rode os testes Cypress (`npm run test:e2e` e `npm run test:e2e:bugs` na pasta `nao-sei-bar-frontend`). Veja [Testes de Interface (Cypress)](#testes-de-interface-cypress).
   - **Unitários:** `dotnet test NSB-API.Tests/NSB-API.Tests.csproj` na pasta `nao-sei-bar-backend` (não precisa de banco).
