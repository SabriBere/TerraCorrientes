using TerraCorrientes.DataAccessLayer.Models;

namespace TerraCorrientes.BusinessLayer.Services.Interfaces
{
    public interface IJwtService
    {
        string GenerateToken(ApplicationUser user, out DateTime expiration);
    }
}
