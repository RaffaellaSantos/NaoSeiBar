using NSB_API.data.dtos;

namespace NSB_API.Tests.data.dtos
{
    public class PaginationParametersTests
    {
        [Fact]
        public void PaginationParameters_ValoresPadrao_PrimeiraPaginaComDezItens()
        {
            var paginacao = new PaginationParameters();

            Assert.Equal(1, paginacao.PageNumber);
            Assert.Equal(10, paginacao.PageSize);
            Assert.Equal(0, paginacao.GetSkip());
            Assert.Equal(10, paginacao.GetTake());
        }

        [Theory]
        [InlineData(1, 10, 0)]
        [InlineData(2, 10, 10)]
        [InlineData(3, 5, 10)]
        [InlineData(4, 25, 75)]
        public void GetSkip_RetornaQuantidadeDeItensDasPaginasAnteriores(int pageNumber, int pageSize, int esperado)
        {
            var paginacao = new PaginationParameters { PageNumber = pageNumber, PageSize = pageSize };

            Assert.Equal(esperado, paginacao.GetSkip());
            Assert.Equal(pageSize, paginacao.GetTake());
        }
    }
}
