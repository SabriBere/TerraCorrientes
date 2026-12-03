using TerraCorrientes.DataAccessLayer.Models;

namespace TerraCorrientes.DataAccessLayer.Repositories
{
    public interface IParcelRepository : IRepository<Parcel>
    {
        Task<IReadOnlyList<Parcel>> GetByUserIdAsync(string userId);
        Task<Parcel?> GetWithAssessmentAsync(Guid id);
        Task<Parcel?> GetTrackedWithAssessmentAsync(Guid id);
    }
}
