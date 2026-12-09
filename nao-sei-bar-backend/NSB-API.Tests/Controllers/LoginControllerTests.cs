using Microsoft.AspNetCore.Mvc;
using Nao_Sei_Bar_Backend.src.data;
using Nao_Sei_Bar_Backend.src.services;
using NSB_API.Controllers;
using NSB_API.Tests.helpers;

namespace NSB_API.Tests.Controllers
{
    public class LoginControllerTests
    {
        private readonly AppDbContext _context;
        private readonly LoginController _loginController;

        public LoginControllerTests()
        {
            _context = AppDbContextFactory.CriarContexto();
            _loginController = new LoginController(new LoginService(_context));
        }

        [Fact]
        public async Task Login_ComModelStateInvalido_RetornaUnauthorized()
        {
            _loginController.ModelState.AddModelError("Cpf", "Campo é obrigatório.");

            var resultado = await _loginController.Login(new LoginDto());

            var unauthorized = Assert.IsType<UnauthorizedObjectResult>(resultado);
            Assert.Equal("Dados inválidos", unauthorized.Value);
        }

        [Fact]
        public async Task Login_ComCredenciaisInvalidas_RetornaUnauthorized()
        {
            var resultado = await _loginController.Login(new LoginDto { Cpf = DadosTeste.CpfValido, Senha = "12345678" });

            var unauthorized = Assert.IsType<UnauthorizedObjectResult>(resultado);
            Assert.Equal("CPF ou Senha inválidos", unauthorized.Value);
        }

        [Fact]
        public async Task Login_ComCredenciaisValidas_RetornaOkTrue()
        {
            _context.Funcionarios.Add(DadosTeste.CriarFuncionario(DadosTeste.CpfValido, "12345678"));
            await _context.SaveChangesAsync();

            var resultado = await _loginController.Login(new LoginDto { Cpf = DadosTeste.CpfValido, Senha = "12345678" });

            var ok = Assert.IsType<OkObjectResult>(resultado);
            Assert.Equal(true, ok.Value);
        }
    }
}
