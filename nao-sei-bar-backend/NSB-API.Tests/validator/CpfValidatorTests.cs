using Nao_Sei_Bar_Backend.src.validators;

namespace NSB_API.Tests.validator
{
    public class CpfValidatorTests
    {
        [Theory]
        [InlineData("529.982.247-25")]
        [InlineData("111.444.777-35")]
        [InlineData("52998224725")]
        public void ValidarCpf_ComCpfValido_RetornaTrue(string cpf)
        {
            Assert.True(CpfValidator.ValidarCpf(cpf));
        }

        [Theory]
        [InlineData("100.000.001-08")]
        [InlineData("100.000.028-10")]
        [InlineData("100.000.046-00")]
        public void ValidarCpf_ComDigitoCalculadoIgualADez_TrataComoZero(string cpf)
        {
            Assert.True(CpfValidator.ValidarCpf(cpf));
        }

        [Theory]
        [InlineData(null)]
        [InlineData("")]
        [InlineData("   ")]
        public void ValidarCpf_ComValorNuloOuVazio_RetornaFalse(string? cpf)
        {
            Assert.False(CpfValidator.ValidarCpf(cpf!));
        }

        [Theory]
        [InlineData("529.982.247-2")]
        [InlineData("529.982.247-255")]
        [InlineData("529.98A.247-25")]
        [InlineData("529 982 247 25")]
        public void ValidarCpf_ComFormatoInvalido_RetornaFalse(string cpf)
        {
            Assert.False(CpfValidator.ValidarCpf(cpf));
        }

        [Theory]
        [InlineData("529.98=.247-25")]
        [InlineData("@29.982.247-25")]
        public void ValidarCpf_ComCaractereNaoNumericoQueMantemDigitosVerificadores_RetornaFalse(string cpf)
        {
            Assert.False(CpfValidator.ValidarCpf(cpf));
        }

        [Theory]
        [InlineData("000.000.000-00")]
        [InlineData("111.111.111-11")]
        [InlineData("999.999.999-99")]
        public void ValidarCpf_ComDigitosRepetidos_RetornaFalse(string cpf)
        {
            Assert.False(CpfValidator.ValidarCpf(cpf));
        }

        [Theory]
        [InlineData("529.982.247-35")]
        [InlineData("529.982.247-26")]
        [InlineData("100.000.001-18")]
        [InlineData("100.000.028-11")]
        public void ValidarCpf_ComDigitoVerificadorIncorreto_RetornaFalse(string cpf)
        {
            Assert.False(CpfValidator.ValidarCpf(cpf));
        }
    }
}
