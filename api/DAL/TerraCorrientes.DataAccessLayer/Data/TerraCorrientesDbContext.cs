using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace TerraCorrientes.DataAccessLayer.Data
{
    public class TerraCorrientesDbContext : IdentityDbContext
    {
        public TerraCorrientesDbContext(DbContextOptions<TerraCorrientesDbContext> options)
            : base(options)
        {
            
        }

        //Configurar los modelos usando Fluent API
        protected override void OnModelCreating(ModelBuilder modelBuilder){
            base.OnModelCreating(modelBuilder);
            // Configuraciones adicionales de los modelos
        }
    }
}