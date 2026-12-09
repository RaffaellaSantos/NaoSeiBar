using Nao_Sei_Bar_Backend.src.data;
using Nao_Sei_Bar_Backend.src.services;
using NSB_API.Tests.helpers;

namespace NSB_API.Tests.services
{
    public class LoginServiceTests
    {
        private readonly AppDbContext _context;
        private readonly LoginService _loginService;

        public LoginServiceTests()
        {
            _context = AppDbContextFactory.CriarContexto();
            _loginService = new LoginService(_context);
        }

        private async Task SalvarFuncionario(string cpf, string senha, bool status = true)
        {
            _context.Funcionarios.Add(DadosTeste.CriarFuncionario(cpf, senha, status));
            await _context.SaveChangesAsync();
        }

        [Fact]
        public async Task ValidarLogin_ComCpfESenhaCorretos_RetornaTrue()
        {
            await SalvarFuncionario(DadosTeste.CpfValido, "12345678");

            var resultado = await _loginService.ValidarLogin(new LoginDto { Cpf = DadosTeste.CpfValido, Senha = "12345678" });

            Assert.True(resultado);
        }

        [Fact]
        public async Task ValidarLogin_ComCpfInexistente_RetornaFalse()
        {
            await SalvarFuncionario(DadosTeste.CpfValido, "12345678");

            var resultado = await _loginService.ValidarLogin(new LoginDto { Cpf = DadosTeste.OutroCpfValido, Senha = "12345678" });

            Assert.False(resultado);
        }

        [Fact]
        public async Task ValidarLogin_ComSenhaIncorreta_RetornaFalse()
        {
            await SalvarFuncionario(DadosTeste.CpfValido, "12345678");

            var resultado = await _loginService.ValidarLogin(new LoginDto { Cpf = DadosTeste.CpfValido, Senha = "senhaErrada" });

            Assert.False(resultado);
        }

        [Fact]
        public async Task ValidarLogin_ComSenhaDeOutroFuncionario_RetornaFalse()
        {
            await SalvarFuncionario(DadosTeste.CpfValido, "11111111");
            await SalvarFuncionario(DadosTeste.OutroCpfValido, "22222222");

            var resultado = await _loginService.ValidarLogin(new LoginDto { Cpf = DadosTeste.CpfValido, Senha = "22222222" });

            Assert.False(resultado);
        }

        [Fact]
        public async Task ValidarLogin_ComFuncionarioInativo_RetornaFalse()
        {
            await SalvarFuncionario(DadosTeste.CpfValido, "12345678", status: false);

            var resultado = await _loginService.ValidarLogin(new LoginDto { Cpf = DadosTeste.CpfValido, Senha = "12345678" });

            Assert.False(resultado);
        }
    }
}
