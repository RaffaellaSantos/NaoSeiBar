# NSB-API.Tests — Testes Unitários da NSB API

Suíte de testes unitários do backend (`NSB-API`), escrita com **xUnit**, **Moq** e **EF Core InMemory**. Complementa as outras duas camadas de teste do projeto, descritas no [README principal](../../README.md#visão-geral-dos-testes): a coleção de testes de API do **Insomnia** e os testes de interface (E2E) com **Cypress**, que exercitam o frontend, a API e o MySQL juntos.

O relatório de métricas, defeitos e análise crítica está em [docs/relatorio-qualidade.md](../../docs/relatorio-qualidade.md).

---

## Índice

- [Ferramentas](#ferramentas)
- [Estrutura](#estrutura)
- [Como Executar](#como-executar)
- [Mocks e Stubs](#mocks-e-stubs)
- [Cobertura de Código](#cobertura-de-código)
- [Teste de Mutação](#teste-de-mutação)
- [Integração Contínua](#integração-contínua)

---

## Ferramentas

| Finalidade | Ferramenta | Versão |
| :--- | :--- | :--- |
| Framework de testes | xUnit | 2.9.3 |
| Mocks | Moq | 4.20.72 |
| Banco em memória (fake do MySQL) | Microsoft.EntityFrameworkCore.InMemory | 8.0.8 |
| Cobertura | coverlet.collector + ReportGenerator | 6.0.4 / 5.4.18 |
| Teste de mutação | Stryker.NET | 5.2.0 |

As ferramentas de linha de comando (ReportGenerator e Stryker.NET) estão fixadas no manifesto [`dotnet-tools.json`](../dotnet-tools.json).

---

## Estrutura

A organização das pastas espelha a do projeto `NSB-API`:

| Pasta / Arquivo | Classe testada | Testes |
| :--- | :--- | :---: |
| `validator/CpfValidatorTests.cs` | `CpfValidator` | 22 |
| `services/GestorServiceTests.cs` | `GestorService` | 26 |
| `services/RhServiceTests.cs` | `RhService` | 14 |
| `services/LoginServiceTests.cs` | `LoginService` | 5 |
| `Controllers/GestorControllerTests.cs` | `GestorController` | 16 |
| `Controllers/RhControllerTests.cs` | `RhController` | 4 |
| `Controllers/LoginControllerTests.cs` | `LoginController` | 3 |
| `data/dtos/ProdutoDtoTests.cs` | `ProdutoDto` (validações) | 9 |
| `data/dtos/PaginationParametersTests.cs` | `PaginationParameters` | 5 |
| `data/enums/EnumSchemaFilterTests.cs` | `EnumSchemaFilter` (Swagger) | 2 |
| `helpers/AppDbContextFactory.cs` | Criação do contexto InMemory | — |
| `helpers/DadosTeste.cs` | Massa de dados (funcionários, produtos, lotes) | — |
| **Total** | | **106** |

Os nomes dos testes seguem o padrão `Metodo_Cenario_ResultadoEsperado`, por exemplo `ValidarLogin_ComSenhaDeOutroFuncionario_RetornaFalse`.

---

## Como Executar

Pré-requisito: **.NET SDK 10** (o projeto usa `net10.0`). O MySQL **não** é necessário.

Todos os comandos abaixo são executados a partir da pasta `nao-sei-bar-backend`:

```bash
# Restaurar as ferramentas locais (uma vez)
dotnet tool restore

# Executar os testes
dotnet test NSB-API.Tests/NSB-API.Tests.csproj

# Executar os testes com cobertura
dotnet test NSB-API.Tests/NSB-API.Tests.csproj --collect:"XPlat Code Coverage"

# Gerar o relatório HTML de cobertura
dotnet reportgenerator -reports:"NSB-API.Tests/TestResults/*/coverage.cobertura.xml" -targetdir:"relatorio-cobertura" -reporttypes:"Html;TextSummary"

# Executar o teste de mutação
cd NSB-API.Tests
dotnet stryker
```

> **Observação:** compile e teste pelo `.csproj`. O `NSB-API.sln` ainda referencia os projetos `Repository` e `Common`, que foram removidos, e por isso `dotnet build NSB-API.sln` falha (ver DEF-03 no relatório de qualidade).

---

## Mocks e Stubs

Os serviços (`GestorService`, `RhService` e `LoginService`) recebem o `AppDbContext` diretamente no construtor, e o `AppDbContext` em produção conecta ao **MySQL**, a dependência externa da aplicação. Os testes isolam essa dependência de duas formas.

### 1. Fake do banco: EF Core InMemory

[`helpers/AppDbContextFactory.cs`](helpers/AppDbContextFactory.cs) cria o `AppDbContext` com o provider `UseInMemoryDatabase`, usando um nome de banco único (`Guid`) por teste:

```csharp
var context = AppDbContextFactory.CriarContexto();
var gestorService = new GestorService(context);
```

- As consultas LINQ dos serviços (`SingleOrDefaultAsync`, `Where`, `Skip/Take`, `FindAsync`) executam de verdade, mas em memória.
- Cada teste tem seu próprio banco, então os testes são independentes e podem rodar em paralelo.
- Nenhum servidor MySQL, Docker ou string de conexão é necessário: a suíte inteira roda em menos de 1 segundo.

### 2. Mock com Moq: `Mock<AppDbContext>`

Para verificar **interações** com o banco e simular **falhas** do MySQL, os testes criam um mock do `AppDbContext` com `CallBase = true`. As consultas continuam indo para o banco InMemory, mas os métodos virtuais de escrita (`SaveChangesAsync` e `AddAsync`) podem ser interceptados e verificados:

```csharp
var contextoMock = new Mock<AppDbContext>(AppDbContextFactory.CriarOptions()) { CallBase = true };
contextoMock
    .Setup(c => c.SaveChangesAsync(It.IsAny<CancellationToken>()))
    .ThrowsAsync(new DbUpdateException("Falha simulada de conexão com o MySQL"));
var gestorService = new GestorService(contextoMock.Object);

await Assert.ThrowsAsync<DbUpdateException>(
    () => gestorService.CadastrarProduto(DadosTeste.CriarProdutoDto()));
```

| Teste | O que o mock garante |
| :--- | :--- |
| `GestorServiceTests.CadastrarProduto_QuandoBancoFalha_PropagaExcecao` | Uma falha do banco não é engolida pelo serviço |
| `GestorServiceTests.CadastrarProduto_ComDadosValidos_SalvaUmaUnicaVez` | `SaveChangesAsync` é chamado exatamente uma vez |
| `GestorServiceTests.CadastrarProduto_ComNomeJaExistente_NaoSalvaNoBanco` | Produto duplicado não gera escrita |
| `GestorServiceTests.DeletarProduto_ComIdInexistente_NaoSalvaNoBanco` | Exclusão de id inexistente não gera escrita |
| `RhServiceTests.CadastrarFuncionario_ComCpfInvalido_NaoAcessaEscritaDoBanco` | CPF inválido não chama `AddAsync` nem `SaveChangesAsync` |
| `RhServiceTests.CadastrarFuncionario_QuandoBancoFalha_PropagaExcecao` | Uma falha do banco no cadastro é propagada |

### Por que não mockar os serviços nos testes dos controllers?

Os controllers dependem das classes concretas `GestorService`, `RhService` e `LoginService`, cujos métodos não são `virtual` nem expostos por interface, e o Moq não consegue interceptá-los. Para não alterar o código de produção, os testes de controller usam os serviços reais sobre o banco InMemory. Introduzir interfaces (`IGestorService` etc.) permitiria testar os controllers de forma totalmente isolada.

---

## Cobertura de Código

A cobertura é coletada pelo **coverlet** com as configurações de [`coverlet.runsettings`](coverlet.runsettings). As migrations do EF (código gerado) e o `Program.cs` (bootstrap) ficam fora da métrica.

| Métrica | Resultado |
| :--- | :---: |
| Linhas | **96,7%** (390 de 403) |
| Ramos (branches) | **100%** (90 de 90) |
| Métodos | 89,6% (112 de 125) |

Todas as classes testadas (serviços, controllers, validador e DTOs) têm 100% de linhas e ramos cobertos. As linhas não cobertas pertencem às entidades `Cliente` e `Comanda`, que ainda não são usadas por nenhum endpoint (o `AtendenteController` está comentado).

O pipeline de CI falha se a cobertura de linhas ficar **abaixo de 70%**.

---

## Teste de Mutação

O **Stryker.NET** altera o código de produção (troca operadores, remove instruções, inverte condições, esvazia strings…) e roda a suíte para cada alteração. Um mutante é **morto** quando algum teste falha. A configuração está em [`stryker-config.json`](stryker-config.json).

| Resultado | Quantidade |
| :--- | :---: |
| Mutantes mortos | **180** |
| Mutantes sobreviventes | 2 |
| Timeout / sem cobertura | 0 / 0 |
| Erro de compilação (descartados) | 3 |
| **Score de mutação** | **98,90%** |

Os 2 sobreviventes são **mutantes equivalentes**, que não alteram o comportamento observável:

1. `AppDbContext.OnModelCreating`: remover `base.OnModelCreating(modelBuilder)` não muda nada, porque a implementação base é vazia.
2. `RhService.ListarFuncionarioPorCpf`: remover o bloco `if (string.IsNullOrWhiteSpace(cpf)) return null;` não muda o resultado, porque a consulta seguinte também retorna `null` para CPF vazio.

O pipeline falha se o score ficar **abaixo de 60%** (`thresholds.break`).

---

## Integração Contínua

O workflow [`.github/workflows/backend-tests.yml`](../../.github/workflows/backend-tests.yml) roda a cada **push** e **pull request**, em dois jobs:

1. **Testes unitários e cobertura:** executa a suíte, gera o relatório de cobertura, publica o resumo na página do job e falha abaixo de 70%.
2. **Teste de mutação (Stryker.NET):** executa após o job de testes, publica o resumo e falha abaixo de 60%.

Os relatórios HTML ficam disponíveis como artefatos (`relatorio-cobertura` e `relatorio-mutacao`) em cada execução.
