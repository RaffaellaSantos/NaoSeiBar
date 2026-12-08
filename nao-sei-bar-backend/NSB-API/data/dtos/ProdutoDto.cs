using Nao_Sei_Bar_Backend.src.data.enums;
using Swashbuckle.AspNetCore.Annotations;
using System.ComponentModel.DataAnnotations;

namespace NSB_API.data.dtos
{
    public class ProdutoDto : IValidatableObject
    {
        [Required(ErrorMessage = "O nome é obrigatório.")]
        public string Nome { get; set; }

        [SwaggerSchema(Description = "Tipo do produto = Cerveja")]
        public Tipo Tipo { get; set; }

        [Range(1.01, double.MaxValue, ErrorMessage = "O valor de venda deve ser maior que 1.")]
        public double ValorVenda { get; set; }

        public string Marca { get; set; }
        public int Quantidade { get; set; }
        public DateTime Validade { get; set; }

        public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
        {
            if (ValorVenda <= 1)
            {
                yield return new ValidationResult(
                    "O valor de venda deve ser maior que 1.",
                    new[] { nameof(ValorVenda) });
            }

            if (Validade.Date <= DateTime.UtcNow.Date)
            {
                yield return new ValidationResult(
                    "A data de validade deve ser maior que o dia atual.",
                    new[] { nameof(Validade) });
            }
        }
    }
}
