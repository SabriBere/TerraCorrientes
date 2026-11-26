using TerraCorrientes.BusinessLayer.DTOs.Soils;

namespace TerraCorrientes.BusinessLayer.Services.Interfaces
{
    public interface ISoilAnalysisService
    {
        Task<IReadOnlyList<SoilUnitDto>> GetAllUnitsAsync();
        Task<SoilUnitDto?> GetUnitByIdAsync(Guid id);
        Task<SoilAnalysisResultDto> AnalyzePointAsync(AnalyzePointRequestDto request);
        Task<SoilAnalysisResultDto> AnalyzePolygonAsync(AnalyzePolygonRequestDto request);
        Task<string> GetSoilsGeoJsonAsync();
    }
}
