using TerraCorrientes.BusinessLayer.DTOs.Parcels;

namespace TerraCorrientes.BusinessLayer.Services.Interfaces
{
    public interface IPdfReportService
    {
        byte[] GenerateParcelReport(ParcelDetailDto parcel, string clientName, string clientEmail);
    }
}
