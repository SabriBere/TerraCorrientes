using TerraCorrientes.DataAccessLayer.Models;

namespace TerraCorrientes.DataAccessLayer.Repositories;

public interface ISoilUnitRepository : IRepository<SoilUnit>
{
    Task<IReadOnlyList<SoilUnit>> FindCandidatesByCoordinatesAsync(
        double latitude,
        double longitude
    );
    Task<IReadOnlyList<SoilUnit>> GetAllActiveUnitsAsync();
}
