using Microsoft.AspNetCore.Mvc;
using Nao_Sei_Bar_Backend.src.data;
using Nao_Sei_Bar_Backend.src.data.entities;
using Nao_Sei_Bar_Backend.src.data.enums;
using NSB_API.Controllers;
using NSB_API.data.dtos;
using NSB_API.services;
using NSB_API.Tests.helpers;

namespace NSB_API.Tests.Controllers
{
    public class GestorControllerTests
    {
        private readonly AppDbContext _context;
        private readonly GestorController _gestorController;

        public GestorControllerTests()
        {
            _context = AppDbContextFactory.CriarContexto();
            _gestorController = new GestorController(new GestorService(_context));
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
            var resultado = await _gestorController.CadastrarProduto(null!);

            var badRequest = Assert.IsType<BadRequestObjectResult>(resultado);
            Assert.Equal("ProdutoDto não fornecido.", badRequest.Value);
        }

        [Theory]
        [InlineData("", 10)]
        [InlineData(null, 10)]
        [InlineData("Skol", 0)]
        [InlineData("Skol", -1)]
        public async Task CadastrarProduto_SemNomeOuQuantidade_RetornaBadRequest(string? nome, int quantidade)
        {
            var produtoDto = DadosTeste.CriarProdutoDto();
            produtoDto.Nome = nome!;
            produtoDto.Quantidade = quantidade;

            var resultado = await _gestorController.CadastrarProduto(produtoDto);

            var badRequest = Assert.IsType<BadRequestObjectResult>(resultado);
            Assert.Equal("Nome e Quantidade são obrigatórios.", badRequest.Value);
        }

        [Fact]
        public async Task CadastrarProduto_ComQuantidadeUm_RetornaOk()
        {
            var produtoDto = DadosTeste.CriarProdutoDto();
            produtoDto.Quantidade = 1;

            var resultado = await _gestorController.CadastrarProduto(produtoDto);

            Assert.IsType<OkObjectResult>(resultado);
        }

        [Fact]
        public async Task CadastrarProduto_ComProdutoDuplicado_RetornaConflict()
        {
            await SalvarProduto(DadosTeste.CriarProduto(nome: "Skol"));

            var resultado = await _gestorController.CadastrarProduto(DadosTeste.CriarProdutoDto("Skol"));

            Assert.IsType<ConflictObjectResult>(resultado);
        }

        [Fact]
        public async Task ListarProduto_ComIdExistente_RetornaOk()
        {
            var produto = await SalvarProduto(DadosTeste.CriarProduto());

            var resultado = await _gestorController.ListarProduto(produto.Id);

            var ok = Assert.IsType<OkObjectResult>(resultado);
            Assert.Equal(produto.Id, Assert.IsType<Produto>(ok.Value).Id);
        }

        [Fact]
        public async Task ListarProduto_ComIdInexistente_RetornaNotFound()
        {
            var resultado = await _gestorController.ListarProduto(999);

            var notFound = Assert.IsType<NotFoundObjectResult>(resultado);
            Assert.Equal("Produto não encontrado.", notFound.Value);
        }

        [Fact]
        public async Task ListarProdutos_ComFiltro_RetornaRespostaPaginada()
        {
            await SalvarProduto(DadosTeste.CriarProduto("Skol", Tipo.Cerveja));
            await SalvarProduto(DadosTeste.CriarProduto("Absolut", Tipo.Vodka));

            var resultado = await _gestorController.ListarProdutos(new PaginationParameters(), Tipo.Vodka);

            var item = Assert.Single(resultado.Items);
            Assert.Equal("Absolut", item.Nome);
        }

        [Fact]
        public async Task AlterarProduto_ComDtoNulo_RetornaBadRequest()
        {
            var resultado = await _gestorController.AlterarProduto(1, null!);

            var badRequest = Assert.IsType<BadRequestObjectResult>(resultado);
            Assert.Equal("ProdutoDto não fornecido.", badRequest.Value);
        }

        [Fact]
        public async Task AlterarProduto_ComDadosValidos_RetornaOk()
        {
            var produto = await SalvarProduto(DadosTeste.CriarProduto());

            var resultado = await _gestorController.AlterarProduto(produto.Id, new ProdutoAlterDto { Nome = "Heineken 600ml" });

            var ok = Assert.IsType<OkObjectResult>(resultado);
            Assert.Equal("Heineken 600ml", Assert.IsType<ProdutoResponseDto>(ok.Value).Nome);
        }

        [Fact]
        public async Task AlterarProduto_ComIdInexistente_RetornaNotFound()
        {
            var resultado = await _gestorController.AlterarProduto(999, new ProdutoAlterDto { Nome = "Heineken 600ml" });

            var notFound = Assert.IsType<NotFoundObjectResult>(resultado);
            Assert.Equal("Produto não encontrado.", notFound.Value);
        }

        [Fact]
        public async Task AlterarProduto_ComNomeDuplicado_RetornaConflict()
        {
            await SalvarProduto(DadosTeste.CriarProduto(nome: "Skol"));
            var produto = await SalvarProduto(DadosTeste.CriarProduto(nome: "Brahma"));

            var resultado = await _gestorController.AlterarProduto(produto.Id, new ProdutoAlterDto { Nome = "Skol" });

            var conflict = Assert.IsType<ConflictObjectResult>(resultado);
            Assert.Contains("Já existe um produto cadastrado com esses dados.", conflict.Value!.ToString());
        }

        [Fact]
        public async Task DeletarProduto_ComIdExistente_RetornaOk()
        {
            var produto = await SalvarProduto(DadosTeste.CriarProduto());

            var resultado = await _gestorController.DeletarProduto(produto.Id);

            var ok = Assert.IsType<OkObjectResult>(resultado);
            Assert.Equal("Produto Deletado", ok.Value);
        }

        [Fact]
        public async Task DeletarProduto_ComIdInexistente_RetornaNotFound()
        {
            var resultado = await _gestorController.DeletarProduto(999);

            var notFound = Assert.IsType<NotFoundObjectResult>(resultado);
            Assert.Equal("Produto não encontrado.", notFound.Value);
        }
    }
}
