using Microsoft.OpenApi.Any;
using Microsoft.OpenApi.Models;
using Nao_Sei_Bar_Backend.src.data.enums;
using NSB_API.data.enums;
using Swashbuckle.AspNetCore.SwaggerGen;

namespace NSB_API.Tests.data.enums
{
    public class EnumSchemaFilterTests
    {
        private static OpenApiSchema AplicarFiltro(Type tipo)
        {
            var schema = new OpenApiSchema();
            var context = new SchemaFilterContext(tipo, null, null);

            new EnumSchemaFilter().Apply(schema, context);

            return schema;
        }

        [Fact]
        public void Apply_ComEnum_PreencheSchemaComNomesDosValores()
        {
            var schema = AplicarFiltro(typeof(Tipo));

            var nomes = schema.Enum.Cast<OpenApiString>().Select(e => e.Value).ToList();
            Assert.Equal(Enum.GetNames(typeof(Tipo)), nomes);
        }

        [Fact]
        public void Apply_ComTipoQueNaoEEnum_NaoAlteraSchema()
        {
            var schema = AplicarFiltro(typeof(string));

            Assert.Empty(schema.Enum);
        }
    }
}
