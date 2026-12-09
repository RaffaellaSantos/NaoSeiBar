# Não Sei Bar — NSB API

[![Testes Backend](https://github.com/RaffaellaSantos/NaoSeiBar/actions/workflows/backend-tests.yml/badge.svg)](https://github.com/RaffaellaSantos/NaoSeiBar/actions/workflows/backend-tests.yml)

API RESTful desenvolvida para o gerenciamento operacional do **Não Sei Bar (NSB)**, contemplando o controle de funcionários, autenticação de usuários por status de ativação e gerenciamento completo (CRUD) do estoque de bebidas e produtos.

---

## Índice

- [Sobre o Projeto](#sobre-o-projeto)
- [Funcionalidades e Regras de Negócio](#funcionalidades-e-regras-de-negócio)
- [Documentação dos Endpoints](#documentação-dos-endpoints)
- [Testes Automatizados no Insomnia (NSB API)](#testes-automatizados-no-insomnia-nsb-api)
  - [Variáveis de Ambiente](#variáveis-de-ambiente)
  - [Automação e Geração de Massa de Dados](#automação-e-geração-de-massa-de-dados)
  - [Cenários de Teste Implementados](#cenários-de-teste-implementados)
  - [Como Executar os Testes](#como-executar-os-testes)
- [Testes Unitários e Qualidade](#testes-unitários-e-qualidade)
- [Como Executar o Projeto Localmente](#como-executar-o-projeto-localmente)

---

## Sobre o Projeto

A **NSB API** centraliza as operações internas de um bar, dividindo-se em três módulos principais:

1. **Gestão de Funcionários:** Cadastro e consulta de colaboradores por CPF, com definição de cargo, carga horária, salário e status contratual.
2. **Autenticação e Login:** Validação de credenciais (`Cpf` e `Senha`) com bloqueio automático para colaboradores inativos.
3. **Gestão de Estoque (Gestor):** Cadastro, listagem com filtro por categoria, consulta individual, edição e exclusão de produtos, garantindo integridade contra duplicidades e valores fora de faixa.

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

## Testes Unitários e Qualidade

Além da coleção do Insomnia, o backend possui uma suíte de **testes unitários** (`nao-sei-bar-backend/NSB-API.Tests`) com xUnit, Moq e EF Core InMemory, que roda sem banco de dados:

```bash
cd nao-sei-bar-backend
dotnet test NSB-API.Tests/NSB-API.Tests.csproj
```

| Métrica | Resultado |
| :--- | :---: |
| Testes unitários | 106 |
| Cobertura de linhas / ramos | 96,7% / 100% |
| Score de mutação (Stryker.NET) | 98,90% |

O pipeline do GitHub Actions executa a suíte, a cobertura e o teste de mutação a cada push e pull request.

- Como executar, estrutura e uso de mocks: [NSB-API.Tests/README.md](nao-sei-bar-backend/NSB-API.Tests/README.md)
- Métricas, TDD, defeitos e análise crítica: [docs/relatorio-qualidade.md](docs/relatorio-qualidade.md)

---

## Como Executar o Projeto Localmente

1. **Clone o repositório:**
   ```bash
   git clone [https://github.com/RaffaellaSantos/NaoSeiBar.git](https://github.com/RaffaellaSantos/NaoSeiBar.git)
   cd NaoSeiBar
   ```

2. **Configure a conexão com o banco de dados:**
   - Ajuste a string de conexão no arquivo `appsettings.json` (ou `appsettings.Development.json`) de acordo com o seu ambiente local.

3. **Aplique as migrations no banco de dados:**
   ```bash
   dotnet ef database update
   ```

4. **Inicie a aplicação:**
   ```bash
   dotnet run
   ```

5. **Valide os endpoints:**
   - Acesse a documentação interativa (Swagger, se habilitado) ou execute a suíte **NSB API** no Insomnia.
