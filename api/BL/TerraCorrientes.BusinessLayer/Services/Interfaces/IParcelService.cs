using TerraCorrientes.BusinessLayer.DTOs.Parcels;

namespace TerraCorrientes.BusinessLayer.Services.Interfaces
{
    public interface IParcelService
    {
        Task<ParcelDetailDto> CreateParcelAsync(string userId, CreateParcelDto dto);
        Task<PagedResultDto<ParcelListDto>> GetUserParcelsAsync(
            string userId,
            ParcelQueryDto query
        );
        Task<ParcelDetailDto?> GetParcelByIdAsync(Guid id, string userId);
        Task<ParcelDetailDto?> PatchParcelAsync(Guid id, string userId, PatchParcelDto dto);
        Task<ParcelDetailDto?> AssessParcelAsync(Guid id, string userId);
        Task<bool> DeleteParcelAsync(Guid id, string userId);
    }
}
