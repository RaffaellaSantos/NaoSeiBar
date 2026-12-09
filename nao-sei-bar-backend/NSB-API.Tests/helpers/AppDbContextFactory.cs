using Microsoft.EntityFrameworkCore;
using Nao_Sei_Bar_Backend.src.data;

namespace NSB_API.Tests.helpers
{
    public static class AppDbContextFactory
    {
        public static DbContextOptions<AppDbContext> CriarOptions(string? nomeBanco = null)
        {
            return new DbContextOptionsBuilder<AppDbContext>()
                .UseInMemoryDatabase(nomeBanco ?? Guid.NewGuid().ToString())
                .Options;
        }

        public static AppDbContext CriarContexto(string? nomeBanco = null)
        {
            return new AppDbContext(CriarOptions(nomeBanco));
        }
    }
}
