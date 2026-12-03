using TerraCorrientes.BusinessLayer.DTOs.Parcels;

namespace TerraCorrientes.BusinessLayer.Services.Interfaces
{
    public interface IParcelService
    {
        Task<ParcelDetailDto> CreateParcelAsync(string userId, CreateParcelDto dto);
        Task<IReadOnlyList<ParcelListDto>> GetUserParcelsAsync(string userId);
        Task<ParcelDetailDto?> GetParcelByIdAsync(Guid id, string userId);
        Task<ParcelDetailDto?> PatchParcelAsync(Guid id, string userId, PatchParcelDto dto);
        Task<bool> DeleteParcelAsync(Guid id, string userId);
    }
}
