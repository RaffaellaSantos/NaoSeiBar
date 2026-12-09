using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Moq;
using Nao_Sei_Bar_Backend.src.data;
using Nao_Sei_Bar_Backend.src.data.entities;
using Nao_Sei_Bar_Backend.src.data.enums;
using NSB_API.data.dtos;
using NSB_API.services;
using NSB_API.Tests.helpers;

namespace NSB_API.Tests.services
{
    public class GestorServiceTests
    {
        private readonly DbContextOptions<AppDbContext> _options;
        private readonly AppDbContext _context;
        private readonly GestorService _gestorService;

        public GestorServiceTests()
        {
            _options = AppDbContextFactory.CriarOptions();
            _context = new AppDbContext(_options);
            _gestorService = new GestorService(_context);
        }

        private async Task<Produto> SalvarProduto(Produto produto)
        {
            _context.Produtos.Add(produto);
            await _context.SaveChangesAsync();
            return produto;
        }

        [Fact]
        public async Task CadastrarProduto_ComDtoNulo_RetornaBadRequest()
        {
            var resultado = await _gestorService.CadastrarProduto(null!);

            var badRequest = Assert.IsType<BadRequestObjectResult>(resultado);
            Assert.Equal("Dados do produto não fornecidos.", badRequest.Value);
        }

        [Fact]
        public async Task CadastrarProduto_ComDadosValidos_RetornaOkEPersisteProduto()
        {
            var produtoDto = DadosTeste.CriarProdutoDto();

            var resultado = await _gestorService.CadastrarProduto(produtoDto);

            var ok = Assert.IsType<OkObjectResult>(resultado);
            var produto = Assert.IsType<Produto>(ok.Value);
            Assert.Equal(produtoDto.Nome, produto.Nome);
            Assert.Equal(produtoDto.Tipo, produto.Tipo);
            Assert.Equal(produtoDto.ValorVenda, produto.ValorVenda);
            Assert.Equal(produtoDto.Marca, produto.Marca);
            Assert.Equal(produtoDto.Quantidade, produto.Quantidade);
            Assert.Equal(produtoDto.Validade, produto.Validade);
            Assert.Equal(1, await _context.Produtos.CountAsync());
        }

        [Fact]
        public async Task CadastrarProduto_ComDadosValidos_CriaLoteEFornecedorMockados()
        {
            var resultado = await _gestorService.CadastrarProduto(DadosTeste.CriarProdutoDto());

            var produto = Assert.IsType<Produto>(Assert.IsType<OkObjectResult>(resultado).Value);
            Assert.NotNull(produto.Lote);
            Assert.Equal("Lote Mockado", produto.Lote.Descricao);
            Assert.Equal(100.0, produto.Lote.ValorTotal);
            Assert.NotNull(produto.Lote.Fornecedor);
            Assert.Equal("Fornecedor Mockado", produto.Lote.Fornecedor.Nome);
            Assert.Equal("Banco Mockado", produto.Lote.Fornecedor.Banco);
            Assert.Equal("12345", produto.Lote.Fornecedor.NumeroConta);
            Assert.Equal("001", produto.Lote.Fornecedor.Agencia);
            Assert.Equal("999999999", produto.Lote.Fornecedor.Telefone);
            Assert.Equal("fornecedor@mock.com", produto.Lote.Fornecedor.Email);
            Assert.True(produto.Lote.Fornecedor.StatusFornecedor);
        }

        [Fact]
        public async Task CadastrarProduto_ComDadosValidos_GeraCnpjComDigitosVerificadoresValidos()
        {
            for (int i = 0; i < 20; i++)
            {
                var resultado = await _gestorService.CadastrarProduto(DadosTeste.CriarProdutoDto($"Produto {i}"));

                var produto = Assert.IsType<Produto>(Assert.IsType<OkObjectResult>(resultado).Value);
                var cnpj = produto.Lote.Fornecedor.Cnpj;

                Assert.Matches(new Regex(@"^\d{2}\.\d{3}\.\d{3}/0001-\d{2}$"), cnpj);
                Assert.True(CnpjValido(cnpj), $"CNPJ gerado inválido: {cnpj}");
            }
        }

        [Fact]
        public async Task CadastrarProduto_ComNomeJaExistente_RetornaConflict()
        {
            await SalvarProduto(DadosTeste.CriarProduto(nome: "Skol Lata"));

            var resultado = await _gestorService.CadastrarProduto(DadosTeste.CriarProdutoDto("Skol Lata"));

            var conflict = Assert.IsType<ConflictObjectResult>(resultado);
            Assert.Equal("O produto já existe.", conflict.Value);
            Assert.Equal(1, await _context.Produtos.CountAsync());
        }

        [Fact]
        public async Task ListarProdutoPorId_ComIdExistente_RetornaProduto()
        {
            var produto = await SalvarProduto(DadosTeste.CriarProduto());

            var resultado = await _gestorService.ListarProdutoPorId(produto.Id);

            Assert.NotNull(resultado);
            Assert.Equal(produto.Id, resultado.Id);
            Assert.Equal(produto.Nome, resultado.Nome);
        }

        [Fact]
        public async Task ListarProdutoPorId_ComIdInexistente_RetornaNull()
        {
            var resultado = await _gestorService.ListarProdutoPorId(999);

            Assert.Null(resultado);
        }

        [Fact]
        public async Task ListarTodosProdutos_SemFiltro_RetornaTodosOsProdutos()
        {
            await SalvarProduto(DadosTeste.CriarProduto("Skol", Tipo.Cerveja));
            await SalvarProduto(DadosTeste.CriarProduto("Absolut", Tipo.Vodka));
            await SalvarProduto(DadosTeste.CriarProduto("Coca-Cola", Tipo.NaoAlcoolico));

            var resultado = await _gestorService.ListarTodosProdutos(new PaginationParameters());

            Assert.Equal(3, resultado.Items.Count());
            Assert.Equal(1, resultado.PageNumber);
            Assert.Equal(10, resultado.PageSize);
        }

        [Fact]
        public async Task ListarTodosProdutos_ComFiltroTipo_RetornaSomenteProdutosDoTipo()
        {
            await SalvarProduto(DadosTeste.CriarProduto("Skol", Tipo.Cerveja));
            await SalvarProduto(DadosTeste.CriarProduto("Brahma", Tipo.Cerveja));
            await SalvarProduto(DadosTeste.CriarProduto("Absolut", Tipo.Vodka));

            var resultado = await _gestorService.ListarTodosProdutos(new PaginationParameters(), Tipo.Cerveja);

            Assert.Equal(2, resultado.Items.Count());
            Assert.All(resultado.Items, p => Assert.Equal(Tipo.Cerveja, p.Tipo));
        }

        [Fact]
        public async Task ListarTodosProdutos_ComPaginacao_RetornaApenasItensDaPagina()
        {
            for (int i = 1; i <= 5; i++)
            {
                await SalvarProduto(DadosTeste.CriarProduto($"Produto {i}"));
            }

            var paginacao = new PaginationParameters { PageNumber = 2, PageSize = 2 };
            var resultado = await _gestorService.ListarTodosProdutos(paginacao);

            var nomes = resultado.Items.Select(p => p.Nome).ToList();
            Assert.Equal(new[] { "Produto 3", "Produto 4" }, nomes);
            Assert.Equal(2, resultado.PageNumber);
            Assert.Equal(2, resultado.PageSize);
        }

        [Fact]
        public async Task ListarTodosProdutos_CampoCurrentPage_ContemTotalDeItensFiltrados()
        {
            for (int i = 1; i <= 3; i++)
            {
                await SalvarProduto(DadosTeste.CriarProduto($"Produto {i}"));
            }

            var resultado = await _gestorService.ListarTodosProdutos(new PaginationParameters { PageSize = 1 });

            Assert.Equal(3, resultado.CurrentPage);
        }

        [Fact]
        public async Task ListarTodosProdutos_MapeiaTodosOsCamposParaResponseDto()
        {
            var produto = await SalvarProduto(DadosTeste.CriarProduto());

            var resultado = await _gestorService.ListarTodosProdutos(new PaginationParameters());

            var item = Assert.Single(resultado.Items);
            Assert.Equal(produto.Id, item.Id);
            Assert.Equal(produto.Nome, item.Nome);
            Assert.Equal(produto.Tipo, item.Tipo);
            Assert.Equal(produto.ValorCompra, item.ValorCompra);
            Assert.Equal(produto.ValorVenda, item.ValorVenda);
            Assert.Equal(produto.Marca, item.Marca);
            Assert.Equal(produto.Quantidade, item.Quantidade);
            Assert.Equal(produto.Validade, item.Validade);
            Assert.Equal(produto.DataEntrada, item.DataEntrada);
            Assert.Equal(produto.Lote.Id, item.Lote.Id);
        }

        [Fact]
        public async Task AlterarProduto_ComIdInexistente_RetornaNull()
        {
            var resultado = await _gestorService.AlterarProduto(999, new ProdutoAlterDto { Nome = "Novo" });

            Assert.Null(resultado);
        }

        [Fact]
        public async Task AlterarProduto_ComTodosOsCampos_AtualizaProduto()
        {
            var produto = await SalvarProduto(DadosTeste.CriarProduto());
            var novaValidade = DateTime.Today.AddYears(1);
            var alteracao = new ProdutoAlterDto
            {
                Nome = "Absolut Original",
                Tipo = Tipo.Vodka,
                ValorVenda = 120,
                Marca = "Absolut",
                Quantidade = 6,
                Validade = novaValidade
            };

            var resultado = await _gestorService.AlterarProduto(produto.Id, alteracao);

            Assert.NotNull(resultado);
            Assert.Equal(produto.Id, resultado.Id);
            Assert.Equal("Absolut Original", resultado.Nome);
            Assert.Equal(Tipo.Vodka, resultado.Tipo);
            Assert.Equal(120, resultado.ValorVenda);
            Assert.Equal("Absolut", resultado.Marca);
            Assert.Equal(6, resultado.Quantidade);
            Assert.Equal(novaValidade, resultado.Validade);
            Assert.Equal(produto.ValorCompra, resultado.ValorCompra);
            Assert.Equal(produto.DataEntrada, resultado.DataEntrada);

            using var outroContexto = new AppDbContext(_options);
            var salvo = await outroContexto.Produtos.FindAsync(produto.Id);
            Assert.Equal("Absolut Original", salvo!.Nome);
        }

        [Fact]
        public async Task AlterarProduto_ComCamposNulos_MantemValoresOriginais()
        {
            var produto = await SalvarProduto(DadosTeste.CriarProduto());
            var original = DadosTeste.CriarProduto();

            var resultado = await _gestorService.AlterarProduto(produto.Id, new ProdutoAlterDto());

            Assert.NotNull(resultado);
            Assert.Equal(original.Nome, resultado.Nome);
            Assert.Equal(original.Tipo, resultado.Tipo);
            Assert.Equal(original.ValorVenda, resultado.ValorVenda);
            Assert.Equal(original.Marca, resultado.Marca);
            Assert.Equal(original.Quantidade, resultado.Quantidade);
            Assert.Equal(original.Validade, resultado.Validade);
        }

        [Fact]
        public async Task AlterarProduto_ComTextosVazios_MantemNomeEMarca()
        {
            var produto = await SalvarProduto(DadosTeste.CriarProduto());

            var resultado = await _gestorService.AlterarProduto(produto.Id, new ProdutoAlterDto { Nome = "", Marca = "" });

            Assert.NotNull(resultado);
            Assert.Equal("Heineken Long Neck", resultado.Nome);
            Assert.Equal("Heineken", resultado.Marca);
        }

        [Theory]
        [InlineData(0, 0)]
        [InlineData(-5, -1)]
        public async Task AlterarProduto_ComValorVendaOuQuantidadeNaoPositivos_IgnoraAlteracao(double valorVenda, int quantidade)
        {
            var produto = await SalvarProduto(DadosTeste.CriarProduto());

            var resultado = await _gestorService.AlterarProduto(
                produto.Id,
                new ProdutoAlterDto { ValorVenda = valorVenda, Quantidade = quantidade });

            Assert.NotNull(resultado);
            Assert.Equal(9.9, resultado.ValorVenda);
            Assert.Equal(24, resultado.Quantidade);
        }

        [Fact]
        public async Task AlterarProduto_ComValorVendaEQuantidadeMinimos_AplicaAlteracao()
        {
            var produto = await SalvarProduto(DadosTeste.CriarProduto());

            var resultado = await _gestorService.AlterarProduto(
                produto.Id,
                new ProdutoAlterDto { ValorVenda = 0.01, Quantidade = 1 });

            Assert.NotNull(resultado);
            Assert.Equal(0.01, resultado.ValorVenda);
            Assert.Equal(1, resultado.Quantidade);
        }

        [Fact]
        public async Task AlterarProduto_ComNomeDeOutroProduto_LancaInvalidOperationException()
        {
            await SalvarProduto(DadosTeste.CriarProduto(nome: "Skol"));
            var produto = await SalvarProduto(DadosTeste.CriarProduto(nome: "Brahma"));

            var excecao = await Assert.ThrowsAsync<InvalidOperationException>(
                () => _gestorService.AlterarProduto(produto.Id, new ProdutoAlterDto { Nome = "Skol" }));

            Assert.Equal("Já existe um produto cadastrado com esses dados.", excecao.Message);
        }

        [Fact]
        public async Task DeletarProduto_ComIdExistente_RemoveERetornaTrue()
        {
            var produto = await SalvarProduto(DadosTeste.CriarProduto());

            var resultado = await _gestorService.DeletarProduto(produto.Id);

            Assert.True(resultado);
            Assert.Equal(0, await _context.Produtos.CountAsync());
        }

        [Fact]
        public async Task DeletarProduto_ComIdInexistente_RetornaFalse()
        {
            var resultado = await _gestorService.DeletarProduto(999);

            Assert.False(resultado);
        }

        [Fact]
        public async Task CadastrarProduto_QuandoBancoFalha_PropagaExcecao()
        {
            var contextoMock = new Mock<AppDbContext>(AppDbContextFactory.CriarOptions()) { CallBase = true };
            contextoMock
                .Setup(c => c.SaveChangesAsync(It.IsAny<CancellationToken>()))
                .ThrowsAsync(new DbUpdateException("Falha simulada de conexão com o MySQL"));
            var gestorService = new GestorService(contextoMock.Object);

            await Assert.ThrowsAsync<DbUpdateException>(
                () => gestorService.CadastrarProduto(DadosTeste.CriarProdutoDto()));
        }

        [Fact]
        public async Task CadastrarProduto_ComDadosValidos_SalvaUmaUnicaVez()
        {
            var contextoMock = new Mock<AppDbContext>(AppDbContextFactory.CriarOptions()) { CallBase = true };
            var gestorService = new GestorService(contextoMock.Object);

            await gestorService.CadastrarProduto(DadosTeste.CriarProdutoDto());

            contextoMock.Verify(c => c.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Once);
        }

        [Fact]
        public async Task CadastrarProduto_ComNomeJaExistente_NaoSalvaNoBanco()
        {
            var options = AppDbContextFactory.CriarOptions();
            using (var contextoSemente = new AppDbContext(options))
            {
                contextoSemente.Produtos.Add(DadosTeste.CriarProduto(nome: "Skol"));
                await contextoSemente.SaveChangesAsync();
            }

            var contextoMock = new Mock<AppDbContext>(options) { CallBase = true };
            var gestorService = new GestorService(contextoMock.Object);

            await gestorService.CadastrarProduto(DadosTeste.CriarProdutoDto("Skol"));

            contextoMock.Verify(c => c.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Never);
        }

        [Fact]
        public async Task DeletarProduto_ComIdInexistente_NaoSalvaNoBanco()
        {
            var contextoMock = new Mock<AppDbContext>(AppDbContextFactory.CriarOptions()) { CallBase = true };
            var gestorService = new GestorService(contextoMock.Object);

            await gestorService.DeletarProduto(999);

            contextoMock.Verify(c => c.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Never);
        }

        private static bool CnpjValido(string cnpj)
        {
            var digitos = cnpj.Where(char.IsDigit).Select(c => c - '0').ToArray();
            if (digitos.Length != 14) return false;

            int[] pesos1 = { 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2 };
            int[] pesos2 = { 6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2 };

            int Digito(int[] pesos)
            {
                var resto = pesos.Select((peso, i) => peso * digitos[i]).Sum() % 11;
                return resto < 2 ? 0 : 11 - resto;
            }

            return digitos[12] == Digito(pesos1) && digitos[13] == Digito(pesos2);
        }
    }
}
