# Relatório de Qualidade — NSB API

Relatório da qualidade do backend do **Não Sei Bar** (`nao-sei-bar-backend/NSB-API`): métricas de teste, evidências de TDD, defeitos encontrados com status de correção e análise crítica.

- **Data de referência:** 09/12/2026
- **Branch:** `testes-extras`
- **Escopo:** backend .NET (`NSB-API`). O frontend Next.js está fora deste relatório: seus testes de interface (Cypress) estão documentados no [README](../README.md#testes-de-interface-cypress) e em [rastreabilidade-testes-ui.md](rastreabilidade-testes-ui.md).

A documentação de como executar os testes e de como os mocks foram usados está em [nao-sei-bar-backend/NSB-API.Tests/README.md](../nao-sei-bar-backend/NSB-API.Tests/README.md).

---

## Índice

- [Relatório de Qualidade — NSB API](#relatório-de-qualidade--nsb-api)
  - [Índice](#índice)
  - [1. Resumo](#1-resumo)
  - [2. Métricas Consolidadas](#2-métricas-consolidadas)
    - [2.1 Testes](#21-testes)
    - [2.2 Cobertura de Código](#22-cobertura-de-código)
    - [2.3 Teste de Mutação](#23-teste-de-mutação)
    - [2.4 Análise Estática (compilação)](#24-análise-estática-compilação)
  - [3. TDD — Ciclos Red-Green-Refactor](#3-tdd--ciclos-red-green-refactor)
    - [Ciclo 1 — Login deve validar a senha do próprio funcionário (DEF-01)](#ciclo-1--login-deve-validar-a-senha-do-próprio-funcionário-def-01)
    - [Ciclo 2 — AlterarProduto deve retornar 404 para produto inexistente (DEF-02)](#ciclo-2--alterarproduto-deve-retornar-404-para-produto-inexistente-def-02)
  - [4. Defeitos Encontrados](#4-defeitos-encontrados)
  - [5. Análise Crítica](#5-análise-crítica)
  - [6. Recomendações](#6-recomendações)

---

## 1. Resumo

| Critério | Resultado | Evidência |
| :--- | :--- | :--- |
| Testes de unidade (≥ 3 classes) | 106 testes em 10 classes | [`NSB-API.Tests`](../nao-sei-bar-backend/NSB-API.Tests) |
| TDD (≥ 2 funcionalidades) | 2 ciclos completos (6 commits) | [Seção 3](#3-tdd--ciclos-red-green-refactor) |
| Cobertura (≥ 70%) | 96,7% linhas / 100% ramos | [Seção 2.2](#22-cobertura-de-código) |
| Mocks / stubs | EF Core InMemory + Moq isolando o MySQL | [README dos testes](../nao-sei-bar-backend/NSB-API.Tests/README.md#mocks-e-stubs) |
| CI/CD com badge | GitHub Actions a cada push/PR | [`backend-tests.yml`](../.github/workflows/backend-tests.yml) |
| Teste de mutação | Score 98,90% (Stryker.NET) | [Seção 2.3](#23-teste-de-mutação) |
| Defeitos registrados | 11 encontrados: 2 corrigidos, 9 abertos | [Seção 4](#4-defeitos-encontrados) |

---

## 2. Métricas Consolidadas

### 2.1 Testes

| Classe testada | Tipo | Testes | Resultado |
| :--- | :--- | :---: | :---: |
| `CpfValidator` | Validador | 22 | OK |
| `GestorService` | Serviço | 26 | OK |
| `RhService` | Serviço | 14 | OK |
| `LoginService` | Serviço | 5 | OK |
| `GestorController` | Controller | 16 | OK |
| `RhController` | Controller | 4 | OK |
| `LoginController` | Controller | 3 | OK |
| `ProdutoDto` | DTO (validação) | 9 | OK |
| `PaginationParameters` | DTO | 5 | OK |
| `EnumSchemaFilter` | Swagger | 2 | OK |
| **Total** | | **106** | **106 aprovados, 0 falhas** |

Tempo de execução da suíte: **≈ 0,6 s** (sem banco de dados externo).

Além dos testes unitários, o projeto já possui **13 cenários de teste de API** no Insomnia (`Insomnia_2026-12-08-13-20-43.yaml`), que exercitam a aplicação de ponta a ponta com MySQL. Também tem **34 testes de interface com Cypress** (25 de fluxos críticos e 9 de regressão de bugs), que passam pelo frontend, pela API e pelo MySQL ([rastreabilidade](rastreabilidade-testes-ui.md)).

### 2.2 Cobertura de Código

Ferramenta: coverlet (formato Cobertura) + ReportGenerator. Migrations do EF e `Program.cs` excluídos da medição.

| Classe | Linhas | Ramos |
| :--- | :---: | :---: |
| `CpfValidator` | 100% | 100% |
| `GestorService` | 100% | 100% |
| `RhService` | 100% | 100% |
| `LoginService` | 100% | 100% |
| `GestorController` | 100% | 100% |
| `RhController` | 100% | 100% |
| `LoginController` | 100% | 100% |
| `ProdutoDto` | 100% | 100% |
| `PaginationParameters` / `PaginatedResponse` | 100% | 100% |
| `EnumSchemaFilter` | 100% | 100% |
| `Fornecedor` (entidade) | 90% | — |
| `Cliente`, `Comanda` (entidades sem uso) | 0% | — |
| **Total do assembly `NSB-API`** | **96,7%** (390/403) | **100%** (90/90) |

### 2.3 Teste de Mutação

Ferramenta: Stryker.NET 5.2.0.

| Arquivo | Mortos | Sobreviventes | Score |
| :--- | :---: | :---: | :---: |
| `services/GestorService.cs` | 68 | 0 | 100% |
| `validator/CpfValidator.cs` | 44 | 0 | 100% |
| `Controllers/GestorController.cs` | 20 | 0 | 100% |
| `services/RhService.cs` | 16 | 1 | 94,12% |
| `data/dtos/ProdutoDto.cs` | 10 | 0 | 100% |
| `services/LoginService.cs` | 8 | 0 | 100% |
| `Controllers/LoginController.cs` | 5 | 0 | 100% |
| `Controllers/RhController.cs` | 4 | 0 | 100% |
| `data/dtos/PaginatedResponse.cs` | 3 | 0 | 100% |
| `data/enums/EnumSchemaFilter.cs` | 2 | 0 | 100% |
| `data/AppDbContext.cs` | 0 | 1 | 0% |
| **Total** | **180** | **2** | **98,90%** |

**Evolução:** a primeira execução do Stryker deu **95,08%**, com 9 sobreviventes. A análise desses mutantes revelou lacunas reais nos testes, que foram corrigidas:

- Remover o `SaveChangesAsync` de `AlterarProduto` não era detectado, porque o teste lia o produto pelo mesmo contexto, que mantém a entidade em memória. O teste passou a conferir a gravação com um contexto novo.
- Trocar `cpf.All(char.IsDigit)` por `cpf.Any(...)` no `CpfValidator` não era detectado. Foram adicionados CPFs com um caractere não numérico cujo código difere do dígito original em múltiplo de 11 (ex.: `529.98=.247-25`). Esse caractere mantém os dígitos verificadores corretos, e só a checagem `All` o rejeita.
- Os dados fixos do fornecedor mockado em `CadastrarProduto` não eram verificados.

Os **2 sobreviventes restantes são mutantes equivalentes**, que não alteram o comportamento observável (detalhes no [README dos testes](../nao-sei-bar-backend/NSB-API.Tests/README.md#teste-de-mutação)).

### 2.4 Análise Estática (compilação)

| Métrica | Valor |
| :--- | :---: |
| Erros de compilação do `NSB-API.csproj` | 0 |
| Avisos de nulabilidade (CS8618 / CS8603 / …) | 35 |
| Pacotes com vulnerabilidade conhecida (NuGet Audit) | 2 (ver DEF-10) |
| Build da solution `NSB-API.sln` | falha (ver DEF-03) |

---

## 3. TDD — Ciclos Red-Green-Refactor

Os dois ciclos foram aplicados a defeitos encontrados durante a escrita dos testes. Para cada um houve três commits separados na branch `testes-extras`: o teste que falha (red), a correção mínima (green) e a refatoração com os testes verdes (refactor).

### Ciclo 1 — Login deve validar a senha do próprio funcionário (DEF-01)

| Fase | Commit | O que foi feito | Resultado da suíte |
| :--- | :--- | :--- | :--- |
| Red | `de8d8c1` | Teste `ValidarLogin_ComSenhaDeOutroFuncionario_RetornaFalse`: CPF do funcionário A com a senha do funcionário B. | 1 falha (`Assert.False() Failure`) — 104 aprovados |
| Green | `923d5ff` | Correção mínima: a busca da senha passa a filtrar também pelo CPF. | 105 aprovados |
| Refactor | `cf0cada` | Remoção da segunda consulta ao banco e dos `else` aninhados; a senha é comparada direto na entidade já carregada. | 105 aprovados |

```csharp
// Antes (bug): procura a senha em QUALQUER funcionário
var funSenha = await _context.Funcionarios.SingleOrDefaultAsync(s => s.Senha == loginDto.Senha);

// Depois do refactor
var funcionario = await _context.Funcionarios.SingleOrDefaultAsync(f => f.Cpf == loginDto.Cpf);
if (funcionario == null || funcionario.Status == false) return false;

return funcionario.Senha == loginDto.Senha;
```

### Ciclo 2 — AlterarProduto deve retornar 404 para produto inexistente (DEF-02)

| Fase | Commit | O que foi feito | Resultado da suíte |
| :--- | :--- | :--- | :--- |
| Red | `f4c88ec` | Teste `AlterarProduto_ComIdInexistente_RetornaNotFound`. | 1 falha (esperado `NotFoundObjectResult`, obtido `OkObjectResult`) — 105 aprovados |
| Green | `4a79313` | O controller trata o retorno `null` do serviço com `NotFound("Produto não encontrado.")`, no mesmo padrão de `ListarProduto` e `DeletarProduto`. | 106 aprovados |
| Refactor | `9bb5564` | A mesma asserção de "produto não encontrado" passou a se repetir em três testes e foi extraída para `AssertProdutoNaoEncontrado`. Código de produção inalterado. | 106 aprovados |

Para conferir o histórico:

```bash
git log --oneline master..testes-extras
```

---

## 4. Defeitos Encontrados

Severidade: **Alta** (segurança ou impede uso), **Média** (comportamento incorreto com contorno), **Baixa** (inconsistência ou manutenção).

| ID | Severidade | Local | Descrição | Status |
| :--- | :---: | :--- | :--- | :---: |
| DEF-01 | Alta | `LoginService.ValidarLogin` | O login validava a senha contra **qualquer** funcionário cadastrado: com o CPF de A e a senha de B, o acesso era liberado. | Corrigido (TDD ciclo 1) |
| DEF-02 | Média | `GestorController.AlterarProduto` | Para um id inexistente, retornava `Ok(null)`, que vira **204 No Content**, em vez do **404** documentado no README. | Corrigido (TDD ciclo 2) |
| DEF-03 | Alta | `NSB-API.sln` | A solution ainda referencia os projetos `Repository` e `Common`, removidos do repositório: `dotnet build NSB-API.sln` falha com `MSB3202`. O CI contorna compilando pelo `.csproj`. | Aberto |
| DEF-04 | Alta | `RhController.ListarFuncionario` / `Funcionario` | A senha é armazenada **em texto puro** e devolvida na resposta de `GET /ListarFuncionarioPorCpf/{cpf}`, que serializa a entidade inteira. | Aberto |
| DEF-05 | Média | `RhService.GerarSenha` | A senha é gerada com `System.Random` (não criptográfico) e tem apenas 8 dígitos numéricos. | Aberto |
| DEF-06 | Média | `GestorService.CadastrarProduto` | A duplicidade é verificada apenas pelo **Nome**, mas o README define a regra como "mesmo Nome **e** mesma Marca". Produtos de marcas diferentes com o mesmo nome são rejeitados. | Aberto (requer decisão do time) |
| DEF-07 | Baixa | `GestorService.ListarTodosProdutos` | O campo `CurrentPage` da resposta paginada recebe o **total de itens**, e não a página atual. Coberto por teste de caracterização (`ListarTodosProdutos_CampoCurrentPage_ContemTotalDeItensFiltrados`). | Aberto |
| DEF-08 | Média | `GestorService.AlterarProduto` | A checagem de duplicidade não exclui o próprio produto: alterar um produto enviando o **nome que ele já tem** (ex.: formulário de edição que reenvia todos os campos) gera **409 Conflict**. | Aberto |
| DEF-09 | Baixa | `RhController` / `RhService` | Sem `[ApiController]`, as validações do `FuncionarioDto` (regex do CPF com máscara) não são aplicadas. O `CpfValidator` aceita CPF com e sem máscara, e o mesmo CPF pode ser cadastrado duas vezes (`529.982.247-25` e `52998224725`). | Aberto |
| DEF-10 | Média | Dependências NuGet | Vulnerabilidades conhecidas: `MySqlConnector 2.3.5` (moderada, GHSA-473q-m89c-ghf8) e `Microsoft.Extensions.Caching.Memory 8.0.0` (alta, GHSA-qj66-m88j-hmgj). | Aberto |
| DEF-11 | Baixa | `ProdutoDto.Validate` | A validade é comparada com `DateTime.UtcNow`, enquanto o restante do sistema usa `DateTime.Now`. Em Manaus (UTC-4), entre 20h e 0h a data UTC já é o dia seguinte, e um produto com validade "amanhã" é rejeitado. | Aberto |

**Totais:** 11 defeitos (3 altos, 5 médios, 3 baixos): 2 corrigidos e 9 abertos.

Os defeitos abertos foram apenas registrados, sem correção, porque alteram regras de negócio, contratos da API ou arquivos de configuração do time e precisam de decisão conjunta. As correções de DEF-01 e DEF-02 mantêm o contrato documentado no README: os cenários do Insomnia continuam com os mesmos status esperados. Essa compatibilidade foi verificada por análise, sem executar a coleção, que depende do MySQL.

---

## 5. Análise Crítica

**O que os números dizem.** Cobertura de 96,7% e score de mutação de 98,90% indicam que praticamente todo o comportamento das classes testadas é verificado por pelo menos uma asserção. O score de mutação é a métrica mais confiável das duas: a cobertura só mostra que a linha foi executada, enquanto a mutação mostra que os testes **perceberiam** uma alteração nela. A diferença apareceu na prática: com 100% de cobertura em `GestorService`, o Stryker ainda encontrou um `SaveChangesAsync` cuja remoção nenhum teste detectava.

**O que os números não dizem.** A base de código é pequena (403 linhas cobríveis), e boa parte da cobertura vem de DTOs e entidades triviais. Números altos aqui são mais fáceis de atingir do que em um sistema maior e não substituem testes de integração.

**Limitações do fake de banco.** O provider InMemory **não é um banco relacional**:

- não aplica chaves estrangeiras obrigatórias. Durante o desenvolvimento, produtos sem `Lote` foram aceitos na gravação e depois sumiram das consultas que projetam `Lote`;
- não aplica restrições de unicidade;
- compara texto diferenciando maiúsculas e minúsculas, enquanto a collation padrão do MySQL não diferencia (no MySQL, "skol" e "Skol" contam como duplicados).

Os testes unitários verificam a lógica dos serviços, mas não o mapeamento para o MySQL. Os testes do Insomnia e os testes de interface com Cypress, que rodam sobre o MySQL real, continuam necessários. Um próximo passo seria executá-los no CI com um container MySQL (Testcontainers ou `services:` do GitHub Actions).

**Limitações dos mocks.** Os serviços dependem da classe concreta `AppDbContext`, e os controllers das classes concretas dos serviços, sem interfaces. Isso obrigou a duas soluções:

- `Mock<AppDbContext>` com `CallBase = true`, que só intercepta métodos virtuais do `DbContext`;
- testes de controller com serviços reais em vez de mocks.

Os testes de controller são, portanto, mais "sociais" do que unitários puros.

**Testes de caracterização.** Alguns testes registram o comportamento atual mesmo quando ele é questionável (DEF-07). Eles protegem contra regressões acidentais, mas precisarão ser atualizados quando o defeito for corrigido, e isso é intencional.

**Aleatoriedade.** `GerarSenha` e `GerarCnpjAleatorio` usam `Random` diretamente, sem como injetar a semente. Os testes verificam **propriedades** (formato, dígitos verificadores válidos, faixa de valores) e repetem a geração 20 vezes no caso do CNPJ, mas não conseguem fixar um valor esperado.

**Sobre o TDD.** Os ciclos foram aplicados a correções de defeitos em código já existente, não ao desenvolvimento das funcionalidades desde o início. O ciclo Red-Green-Refactor foi seguido com rigor (teste falhando antes do código, correção mínima, refatoração com a suíte verde). Mesmo assim, o projeto como um todo não foi desenvolvido com TDD, e boa parte da suíte é de testes escritos após o código.

---

## 6. Recomendações

Em ordem de prioridade:

1. **Remover de `NSB-API.sln` as referências a `Repository` e `Common` (DEF-03)** e adicionar o `NSB-API.Tests` à solution, para que o Visual Studio mostre os testes no Test Explorer.
2. **Tratar as senhas (DEF-04, DEF-05):** armazenar hash (ex.: `PasswordHasher<T>` do ASP.NET Core), gerar com `RandomNumberGenerator` e retornar um DTO sem o campo `Senha`.
3. **Atualizar os pacotes vulneráveis (DEF-10)** e alinhar as versões do EF Core e do Pomelo.
4. **Decidir a regra de duplicidade de produto (DEF-06)** e corrigir a autoexclusão em `AlterarProduto` (DEF-08), sempre começando por um teste que falha.
5. **Introduzir interfaces** (`IGestorService`, `IRhService`, `ILoginService`) para permitir testes de controller isolados com Moq.
6. **Executar a coleção do Insomnia e os testes Cypress no CI** com MySQL em container (ex.: Inso CLI para o Insomnia e `cypress run` com a API e o frontend no ar), para cobrir o que o banco InMemory não cobre.
