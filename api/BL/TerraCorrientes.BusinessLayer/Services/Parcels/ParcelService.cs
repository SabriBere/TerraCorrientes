using TerraCorrientes.BusinessLayer.DTOs.Parcels;
using TerraCorrientes.BusinessLayer.DTOs.Soils;
using TerraCorrientes.BusinessLayer.Services.Interfaces;
using TerraCorrientes.DataAccessLayer.Data;
using TerraCorrientes.DataAccessLayer.Models;
using TerraCorrientes.DataAccessLayer.Repositories;

namespace TerraCorrientes.BusinessLayer.Services.Parcels
{
    public class ParcelService : IParcelService
    {
        private readonly IParcelRepository _parcelRepository;
        private readonly ISoilAnalysisService _soilAnalysisService;
        private readonly TerraCorrientesDbContext _context;

        public ParcelService(
            IParcelRepository parcelRepository,
            ISoilAnalysisService soilAnalysisService,
            TerraCorrientesDbContext context
        )
        {
            _parcelRepository = parcelRepository;
            _soilAnalysisService = soilAnalysisService;
            _context = context;
        }

        public async Task<ParcelDetailDto> CreateParcelAsync(string userId, CreateParcelDto dto)
        {
            // Ejecutar análisis agrológico
            var assessmentResult = await _soilAnalysisService.AnalyzePointAsync(
                new AnalyzePointRequestDto
                {
                    Latitude = dto.Latitude,
                    Longitude = dto.Longitude,
                    ParcelName = dto.Name,
                    EstimatedAreaHectares = dto.AreaHectares,
                }
            );

            var parcel = new Parcel
            {
                UserId = userId,
                Name = dto.Name,
                CadastralId = dto.CadastralId,
                Latitude = dto.Latitude,
                Longitude = dto.Longitude,
                AreaHectares = dto.AreaHectares,
                BoundaryGeoJson = dto.BoundaryGeoJson,
                CreatedAt = DateTime.UtcNow,
            };

            var assessment = new ParcelAssessment
            {
                Parcel = parcel,
                DominantSoilUnitId = assessmentResult.DominantSoilUnit.Id,
                AgriculturalScore = assessmentResult.AgriculturalScore,
                LivestockScore = assessmentResult.LivestockScore,
                ForestryScore = assessmentResult.ForestryScore,
                CarryingCapacity = assessmentResult.CarryingCapacity,
                ExecutiveSummary = assessmentResult.ExecutiveSummary,
                LimitingFactors = assessmentResult.LimitingFactors,
                RecommendedActions = assessmentResult.RecommendedActions,
                EvaluatedAt = DateTime.UtcNow,
            };

            parcel.Assessments.Add(assessment);

            await _parcelRepository.AddAsync(parcel);
            await _parcelRepository.SaveChangesAsync();

            return new ParcelDetailDto
            {
                Id = parcel.Id,
                Name = parcel.Name,
                CadastralId = parcel.CadastralId,
                Latitude = parcel.Latitude,
                Longitude = parcel.Longitude,
                AreaHectares = parcel.AreaHectares,
                BoundaryGeoJson = parcel.BoundaryGeoJson,
                CreatedAt = parcel.CreatedAt,
                LatestAssessment = assessmentResult,
            };
        }

        public async Task<IReadOnlyList<ParcelListDto>> GetUserParcelsAsync(string userId)
        {
            var parcels = await _parcelRepository.GetByUserIdAsync(userId);

            return parcels
                .Select(p =>
                {
                    var latestAssessment = p
                        .Assessments.OrderByDescending(a => a.EvaluatedAt)
                        .FirstOrDefault();
                    return new ParcelListDto
                    {
                        Id = p.Id,
                        Name = p.Name,
                        CadastralId = p.CadastralId,
                        Latitude = p.Latitude,
                        Longitude = p.Longitude,
                        AreaHectares = p.AreaHectares,
                        DominantSoilSymbol = latestAssessment?.DominantSoilUnit?.Symbol ?? "N/D",
                        DominantSoilName =
                            latestAssessment?.DominantSoilUnit?.Name ?? "No evaluado",
                        AgriculturalScore = latestAssessment?.AgriculturalScore ?? 0,
                        LivestockScore = latestAssessment?.LivestockScore ?? 0,
                        CreatedAt = p.CreatedAt,
                    };
                })
                .ToList();
        }

        public async Task<ParcelDetailDto?> GetParcelByIdAsync(Guid id, string userId)
        {
            var parcel = await _parcelRepository.GetWithAssessmentAsync(id);

            if (parcel == null || parcel.UserId != userId)
            {
                return null;
            }

            var latestAssessment = parcel
                .Assessments.OrderByDescending(a => a.EvaluatedAt)
                .FirstOrDefault();
            SoilAnalysisResultDto? assessmentDto = null;

            if (latestAssessment?.DominantSoilUnit != null)
            {
                var unit = latestAssessment.DominantSoilUnit;
                assessmentDto = new SoilAnalysisResultDto
                {
                    Latitude = parcel.Latitude,
                    Longitude = parcel.Longitude,
                    AreaHectares = parcel.AreaHectares,
                    DominantSoilUnit = new SoilUnitDto
                    {
                        Id = unit.Id,
                        Symbol = unit.Symbol,
                        Name = unit.Name,
                        Taxonomy = unit.Taxonomy,
                        UsdaClass = unit.UsdaClass,
                        SubclassLimitation = unit.SubclassLimitation,
                        AgriculturalAptitude = unit.AgriculturalAptitude,
                        LivestockAptitude = unit.LivestockAptitude,
                        ForestryAptitude = unit.ForestryAptitude,
                        SurfaceTexture = unit.SurfaceTexture,
                        DrainageClass = unit.DrainageClass,
                        PhRange = unit.PhRange,
                        OrganicMatter = unit.OrganicMatter,
                        FloodRisk = unit.FloodRisk,
                        RecommendedCrops = unit.RecommendedCrops,
                        RecommendedPastures = unit.RecommendedPastures,
                        MainLimitations = unit.MainLimitations,
                        AgronomicManagementTips = unit.AgronomicManagementTips,
                        ColorHex = unit.ColorHex,
                    },
                    AgriculturalScore = latestAssessment.AgriculturalScore,
                    LivestockScore = latestAssessment.LivestockScore,
                    ForestryScore = latestAssessment.ForestryScore,
                    CarryingCapacity = latestAssessment.CarryingCapacity,
                    ExecutiveSummary = latestAssessment.ExecutiveSummary,
                    LimitingFactors = latestAssessment.LimitingFactors,
                    RecommendedActions = latestAssessment.RecommendedActions,
                    RecommendedCropList = unit
                        .RecommendedCrops.Split(',', StringSplitOptions.RemoveEmptyEntries)
                        .Select(s => s.Trim())
                        .ToList(),
                    RecommendedPastureList = unit
                        .RecommendedPastures.Split(',', StringSplitOptions.RemoveEmptyEntries)
                        .Select(s => s.Trim())
                        .ToList(),
                    EvaluatedAt = latestAssessment.EvaluatedAt,
                };
            }

            return new ParcelDetailDto
            {
                Id = parcel.Id,
                Name = parcel.Name,
                CadastralId = parcel.CadastralId,
                Latitude = parcel.Latitude,
                Longitude = parcel.Longitude,
                AreaHectares = parcel.AreaHectares,
                BoundaryGeoJson = parcel.BoundaryGeoJson,
                CreatedAt = parcel.CreatedAt,
                LatestAssessment = assessmentDto,
            };
        }

        public async Task<bool> DeleteParcelAsync(Guid id, string userId)
        {
            var parcel = await _parcelRepository.GetByIdAsync(id);

            if (parcel == null || parcel.UserId != userId)
            {
                return false;
            }

            _parcelRepository.Delete(parcel);
            await _parcelRepository.SaveChangesAsync();
            return true;
        }
    }
}
