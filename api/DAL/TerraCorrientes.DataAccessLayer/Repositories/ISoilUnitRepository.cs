using TerraCorrientes.DataAccessLayer.Models;

namespace TerraCorrientes.DataAccessLayer.Repositories
{
    public interface ISoilUnitRepository : IRepository<SoilUnit>
    {
        Task<SoilUnit?> FindByCoordinatesAsync(double latitude, double longitude);
        Task<IReadOnlyList<SoilUnit>> GetAllActiveUnitsAsync();
    }
}
