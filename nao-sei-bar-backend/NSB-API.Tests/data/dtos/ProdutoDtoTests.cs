using System.ComponentModel.DataAnnotations;
using NSB_API.data.dtos;
using NSB_API.Tests.helpers;

namespace NSB_API.Tests.data.dtos
{
    public class ProdutoDtoTests
    {
        private static List<ValidationResult> Validar(ProdutoDto produtoDto)
        {
            return produtoDto.Validate(new ValidationContext(produtoDto)).ToList();
        }

        [Fact]
        public void Validate_ComDadosValidos_NaoRetornaErros()
        {
            Assert.Empty(Validar(DadosTeste.CriarProdutoDto()));
        }

        [Theory]
        [InlineData(1)]
        [InlineData(0)]
        [InlineData(-10)]
        public void Validate_ComValorVendaMenorOuIgualAUm_RetornaErroDeValorVenda(double valorVenda)
        {
            var produtoDto = DadosTeste.CriarProdutoDto();
            produtoDto.ValorVenda = valorVenda;

            var erro = Assert.Single(Validar(produtoDto));

            Assert.Equal("O valor de venda deve ser maior que 1.", erro.ErrorMessage);
            Assert.Contains(nameof(ProdutoDto.ValorVenda), erro.MemberNames);
        }

        [Fact]
        public void Validate_ComValorVendaLogoAcimaDeUm_NaoRetornaErros()
        {
            var produtoDto = DadosTeste.CriarProdutoDto();
            produtoDto.ValorVenda = 1.01;

            Assert.Empty(Validar(produtoDto));
        }

        [Fact]
        public void Validate_ComValidadeHoje_RetornaErroDeValidade()
        {
            var produtoDto = DadosTeste.CriarProdutoDto();
            produtoDto.Validade = DateTime.UtcNow.Date;

            var erro = Assert.Single(Validar(produtoDto));

            Assert.Equal("A data de validade deve ser maior que o dia atual.", erro.ErrorMessage);
            Assert.Contains(nameof(ProdutoDto.Validade), erro.MemberNames);
        }

        [Fact]
        public void Validate_ComValidadeNoPassado_RetornaErroDeValidade()
        {
            var produtoDto = DadosTeste.CriarProdutoDto();
            produtoDto.Validade = DateTime.UtcNow.Date.AddDays(-1);

            Assert.Single(Validar(produtoDto));
        }

        [Fact]
        public void Validate_ComValorVendaEValidadeInvalidos_RetornaDoisErros()
        {
            var produtoDto = DadosTeste.CriarProdutoDto();
            produtoDto.ValorVenda = 0;
            produtoDto.Validade = DateTime.UtcNow.Date;

            Assert.Equal(2, Validar(produtoDto).Count);
        }

        [Fact]
        public void TryValidateObject_SemNome_RetornaErroDeCampoObrigatorio()
        {
            var produtoDto = DadosTeste.CriarProdutoDto();
            produtoDto.Nome = null!;
            var erros = new List<ValidationResult>();

            var valido = Validator.TryValidateObject(produtoDto, new ValidationContext(produtoDto), erros, validateAllProperties: true);

            Assert.False(valido);
            Assert.Contains(erros, e => e.ErrorMessage == "O nome é obrigatório.");
        }
    }
}
