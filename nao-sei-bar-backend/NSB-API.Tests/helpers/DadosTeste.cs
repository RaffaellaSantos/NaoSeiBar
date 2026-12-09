using Nao_Sei_Bar_Backend.src.data.entities;
using Nao_Sei_Bar_Backend.src.data.enums;
using NaoSeiBar.src.data.entities;
using NSB_API.data.dtos;
using NSB_API.data.entities;

namespace NSB_API.Tests.helpers
{
    public static class DadosTeste
    {
        public const string CpfValido = "529.982.247-25";
        public const string OutroCpfValido = "111.444.777-35";

        private static int _sequencialFornecedor;

        public static Funcionario CriarFuncionario(
            string cpf = CpfValido,
            string senha = "12345678",
            bool status = true)
        {
            return new Funcionario
            {
                Cpf = cpf,
                Nome = "Funcionário Teste",
                DataNascimento = new DateTime(1995, 5, 10),
                Funcao = Funcao.Atendente,
                Salario = 2500,
                Status = status,
                DataContratacao = new DateTime(2024, 1, 15),
                CargaHorario = 40,
                Telefone = "92999999999",
                Senha = senha
            };
        }

        public static FuncionarioDto CriarFuncionarioDto(string cpf = CpfValido)
        {
            return new FuncionarioDto
            {
                Cpf = cpf,
                Nome = "Funcionário Teste",
                DataNascimento = new DateTime(1995, 5, 10),
                Funcao = Funcao.RH,
                Salario = 3500,
                Status = true,
                DataContratacao = new DateTime(2024, 1, 15),
                CargaHorario = 40,
                Telefone = "92999999999"
            };
        }

        public static Produto CriarProduto(
            string nome = "Heineken Long Neck",
            Tipo tipo = Tipo.Cerveja,
            string marca = "Heineken")
        {
            return new Produto
            {
                Nome = nome,
                Tipo = tipo,
                ValorCompra = 4.5,
                ValorVenda = 9.9,
                Marca = marca,
                Quantidade = 24,
                Validade = DateTime.Today.AddMonths(6),
                Lote = CriarLote(),
                DataEntrada = DateTime.Today
            };
        }

        public static Lote CriarLote()
        {
            var sequencial = Interlocked.Increment(ref _sequencialFornecedor);

            return new Lote
            {
                DataFornecimento = DateTime.Today,
                Descricao = "Lote Teste",
                ValorTotal = 100.0,
                Fornecedor = new Fornecedor
                {
                    Cnpj = $"fornecedor-teste-{sequencial}",
                    Nome = "Fornecedor Teste",
                    Banco = "Banco Teste",
                    NumeroConta = "12345",
                    Agencia = "001",
                    StatusFornecedor = true,
                    DataContratacao = DateTime.Today,
                    Telefone = "92999999999",
                    Email = "fornecedor@teste.com"
                }
            };
        }

        public static ProdutoDto CriarProdutoDto(string nome = "Heineken Long Neck")
        {
            return new ProdutoDto
            {
                Nome = nome,
                Tipo = Tipo.Cerveja,
                ValorVenda = 9.9,
                Marca = "Heineken",
                Quantidade = 24,
                Validade = DateTime.Today.AddMonths(6)
            };
        }
    }
}
