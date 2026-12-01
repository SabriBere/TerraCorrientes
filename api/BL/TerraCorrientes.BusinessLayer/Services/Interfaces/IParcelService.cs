using TerraCorrientes.BusinessLayer.DTOs.Parcels;

namespace TerraCorrientes.BusinessLayer.Services.Interfaces
{
    public interface IParcelService
    {
        Task<ParcelDetailDto> CreateParcelAsync(string userId, CreateParcelDto dto);
        Task<IReadOnlyList<ParcelListDto>> GetUserParcelsAsync(string userId);
        Task<ParcelDetailDto?> GetParcelByIdAsync(Guid id, string userId);
        Task<ParcelDetailDto?> UpdateParcelAsync(Guid id, string userId, UpdateParcelDto dto);
        Task<bool> DeleteParcelAsync(Guid id, string userId);
    }
}
