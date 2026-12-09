using Microsoft.AspNetCore.Mvc;
using Nao_Sei_Bar_Backend.src.data;
using NSB_API.Controllers;
using NSB_API.data.entities;
using NSB_API.services;
using NSB_API.Tests.helpers;

namespace NSB_API.Tests.Controllers
{
    public class RhControllerTests
    {
        private readonly AppDbContext _context;
        private readonly RhController _rhController;

        public RhControllerTests()
        {
            _context = AppDbContextFactory.CriarContexto();
            _rhController = new RhController(new RhService(_context));
        }

        [Fact]
        public async Task CadastrarFuncionario_ComDtoNulo_RetornaBadRequest()
        {
            var resultado = await _rhController.CadastrarFuncionario(null!);

            var badRequest = Assert.IsType<BadRequestObjectResult>(resultado);
            Assert.Equal("Entrada inválida", badRequest.Value);
        }

        [Fact]
        public async Task CadastrarFuncionario_ComDadosValidos_RetornaOk()
        {
            var resultado = await _rhController.CadastrarFuncionario(DadosTeste.CriarFuncionarioDto());

            var ok = Assert.IsType<OkObjectResult>(resultado);
            Assert.Equal(DadosTeste.CpfValido, Assert.IsType<Funcionario>(ok.Value).Cpf);
        }

        [Fact]
        public async Task ListarFuncionario_ComCpfExistente_RetornaOk()
        {
            _context.Funcionarios.Add(DadosTeste.CriarFuncionario(DadosTeste.CpfValido));
            await _context.SaveChangesAsync();

            var resultado = await _rhController.ListarFuncionario(DadosTeste.CpfValido);

            var ok = Assert.IsType<OkObjectResult>(resultado);
            Assert.Equal(DadosTeste.CpfValido, Assert.IsType<Funcionario>(ok.Value).Cpf);
        }

        [Fact]
        public async Task ListarFuncionario_ComCpfInexistente_RetornaNotFound()
        {
            var resultado = await _rhController.ListarFuncionario(DadosTeste.OutroCpfValido);

            var notFound = Assert.IsType<NotFoundObjectResult>(resultado);
            Assert.Equal("Funcionario não encontrado", notFound.Value);
        }
    }
}
