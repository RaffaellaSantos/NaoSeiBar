using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Moq;
using Nao_Sei_Bar_Backend.src.data;
using NSB_API.data.entities;
using NSB_API.services;
using NSB_API.Tests.helpers;

namespace NSB_API.Tests.services
{
    public class RhServiceTests
    {
        private readonly AppDbContext _context;
        private readonly RhService _rhService;

        public RhServiceTests()
        {
            _context = AppDbContextFactory.CriarContexto();
            _rhService = new RhService(_context);
        }

        [Fact]
        public async Task CadastrarFuncionario_ComDtoNulo_RetornaBadRequest()
        {
            var resultado = await _rhService.CadastrarFuncionario(null!);

            var badRequest = Assert.IsType<BadRequestObjectResult>(resultado);
            Assert.Equal("Dados do funcionário não fornecidos", badRequest.Value);
        }

        [Theory]
        [InlineData("123.456.789-00")]
        [InlineData("111.111.111-11")]
        [InlineData("")]
        public async Task CadastrarFuncionario_ComCpfInvalido_RetornaBadRequest(string cpf)
        {
            var resultado = await _rhService.CadastrarFuncionario(DadosTeste.CriarFuncionarioDto(cpf));

            var badRequest = Assert.IsType<BadRequestObjectResult>(resultado);
            Assert.Equal("CPF inválido.", badRequest.Value);
            Assert.Equal(0, await _context.Funcionarios.CountAsync());
        }

        [Fact]
        public async Task CadastrarFuncionario_ComCpfJaCadastrado_RetornaBadRequest()
        {
            _context.Funcionarios.Add(DadosTeste.CriarFuncionario(DadosTeste.CpfValido));
            await _context.SaveChangesAsync();

            var resultado = await _rhService.CadastrarFuncionario(DadosTeste.CriarFuncionarioDto(DadosTeste.CpfValido));

            var badRequest = Assert.IsType<BadRequestObjectResult>(resultado);
            Assert.Equal("CPF já cadastrado.", badRequest.Value);
            Assert.Equal(1, await _context.Funcionarios.CountAsync());
        }

        [Fact]
        public async Task CadastrarFuncionario_ComDadosValidos_RetornaOkEPersisteFuncionario()
        {
            var funcionarioDto = DadosTeste.CriarFuncionarioDto();

            var resultado = await _rhService.CadastrarFuncionario(funcionarioDto);

            var ok = Assert.IsType<OkObjectResult>(resultado);
            var funcionario = Assert.IsType<Funcionario>(ok.Value);
            Assert.Equal(funcionarioDto.Cpf, funcionario.Cpf);
            Assert.Equal(funcionarioDto.Nome, funcionario.Nome);
            Assert.Equal(funcionarioDto.DataNascimento, funcionario.DataNascimento);
            Assert.Equal(funcionarioDto.Funcao, funcionario.Funcao);
            Assert.Equal(funcionarioDto.Salario, funcionario.Salario);
            Assert.Equal(funcionarioDto.Status, funcionario.Status);
            Assert.Equal(funcionarioDto.DataContratacao, funcionario.DataContratacao);
            Assert.Equal(funcionarioDto.CargaHorario, funcionario.CargaHorario);
            Assert.Equal(funcionarioDto.Telefone, funcionario.Telefone);
            Assert.NotNull(await _context.Funcionarios.FindAsync(funcionarioDto.Cpf));
        }

        [Fact]
        public async Task CadastrarFuncionario_ComDadosValidos_GeraSenhaNumericaDeOitoDigitos()
        {
            var resultado = await _rhService.CadastrarFuncionario(DadosTeste.CriarFuncionarioDto());

            var funcionario = Assert.IsType<Funcionario>(Assert.IsType<OkObjectResult>(resultado).Value);
            Assert.Matches(@"^[1-9]\d{7}$", funcionario.Senha);
        }

        [Theory]
        [InlineData(null)]
        [InlineData("")]
        [InlineData("   ")]
        public async Task ListarFuncionarioPorCpf_ComCpfNuloOuVazio_RetornaNull(string? cpf)
        {
            var resultado = await _rhService.ListarFuncionarioPorCpf(cpf!);

            Assert.Null(resultado);
        }

        [Fact]
        public async Task ListarFuncionarioPorCpf_ComCpfExistente_RetornaFuncionario()
        {
            _context.Funcionarios.Add(DadosTeste.CriarFuncionario(DadosTeste.CpfValido));
            await _context.SaveChangesAsync();

            var resultado = await _rhService.ListarFuncionarioPorCpf(DadosTeste.CpfValido);

            Assert.NotNull(resultado);
            Assert.Equal(DadosTeste.CpfValido, resultado.Cpf);
        }

        [Fact]
        public async Task ListarFuncionarioPorCpf_ComCpfInexistente_RetornaNull()
        {
            var resultado = await _rhService.ListarFuncionarioPorCpf(DadosTeste.OutroCpfValido);

            Assert.Null(resultado);
        }

        [Fact]
        public async Task CadastrarFuncionario_ComCpfInvalido_NaoAcessaEscritaDoBanco()
        {
            var contextoMock = new Mock<AppDbContext>(AppDbContextFactory.CriarOptions()) { CallBase = true };
            var rhService = new RhService(contextoMock.Object);

            await rhService.CadastrarFuncionario(DadosTeste.CriarFuncionarioDto("123.456.789-00"));

            contextoMock.Verify(c => c.AddAsync(It.IsAny<Funcionario>(), It.IsAny<CancellationToken>()), Times.Never);
            contextoMock.Verify(c => c.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Never);
        }

        [Fact]
        public async Task CadastrarFuncionario_QuandoBancoFalha_PropagaExcecao()
        {
            var contextoMock = new Mock<AppDbContext>(AppDbContextFactory.CriarOptions()) { CallBase = true };
            contextoMock
                .Setup(c => c.SaveChangesAsync(It.IsAny<CancellationToken>()))
                .ThrowsAsync(new DbUpdateException("Falha simulada de conexão com o MySQL"));
            var rhService = new RhService(contextoMock.Object);

            await Assert.ThrowsAsync<DbUpdateException>(
                () => rhService.CadastrarFuncionario(DadosTeste.CriarFuncionarioDto()));
        }
    }
}
