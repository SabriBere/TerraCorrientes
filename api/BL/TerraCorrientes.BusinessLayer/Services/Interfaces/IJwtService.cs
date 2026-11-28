using TerraCorrientes.DataAccessLayer.Models;

namespace TerraCorrientes.BusinessLayer.Services.Interfaces
{
    public interface IJwtService
    {
        string GenerateAccessToken(ApplicationUser user, out DateTime expiration);
    }
}
