using TerraCorrientes.DataAccessLayer.Models;

namespace TerraCorrientes.DataAccessLayer.Repositories
{
    public interface IParcelRepository : IRepository<Parcel>
    {
        Task<(IReadOnlyList<Parcel> Items, int TotalCount)> GetPagedByUserIdAsync(
            string userId,
            int page,
            int pageSize,
            string? search
        );
        Task<Parcel?> GetWithAssessmentAsync(Guid id);
        Task<Parcel?> GetTrackedWithAssessmentAsync(Guid id);
        Task AddAssessmentAsync(ParcelAssessment assessment);
    }
}
