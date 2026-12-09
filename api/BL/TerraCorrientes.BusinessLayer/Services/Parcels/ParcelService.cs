using TerraCorrientes.BusinessLayer.DTOs.Parcels;
using TerraCorrientes.BusinessLayer.DTOs.Soils;
using TerraCorrientes.BusinessLayer.Mappers.Parcels;
using TerraCorrientes.BusinessLayer.Services.Interfaces;
using TerraCorrientes.BusinessLayer.Services.SoilAnalysis;
using TerraCorrientes.DataAccessLayer.Models;
using TerraCorrientes.DataAccessLayer.Repositories;

namespace TerraCorrientes.BusinessLayer.Services.Parcels;

public class ParcelService : IParcelService
{
    private readonly IParcelRepository _parcelRepository;
    private readonly ISoilAnalysisService _soilAnalysisService;

    public ParcelService(
        IParcelRepository parcelRepository,
        ISoilAnalysisService soilAnalysisService
    )
    {
        _parcelRepository = parcelRepository;
        _soilAnalysisService = soilAnalysisService;
    }

    public async Task<ParcelDetailDto> CreateParcelAsync(string userId, CreateParcelDto dto)
    {
        SoilAnalysisResultDto? assessmentResult = null;
        double effectiveLatitude;
        double effectiveLongitude;
        double effectiveAreaHectares;

        if (!string.IsNullOrWhiteSpace(dto.BoundaryGeoJson))
        {
            var coordinates = SoilAnalysisService.ExtractCoordinatesFromGeoJsonPolygon(
                dto.BoundaryGeoJson
            );
            if (coordinates == null || coordinates.Count < 3)
            {
                throw new ArgumentException(
                    "El formato de BoundaryGeoJson es inválido. Debe ser un objeto GeoJSON de tipo Polygon con al menos 3 vértices."
                );
            }

            try
            {
                assessmentResult = await _soilAnalysisService.AnalyzePolygonAsync(
                    new AnalyzePolygonRequestDto
                    {
                        Coordinates = coordinates,
                        ParcelName = dto.Name,
                        CadastralId = dto.CadastralId,
                    }
                );

                effectiveLatitude = assessmentResult.Latitude;
                effectiveLongitude = assessmentResult.Longitude;
                effectiveAreaHectares = assessmentResult.AreaHectares;
            }
            catch (ArgumentOutOfRangeException)
            {
                // Fuera de cobertura: guardar el terreno igual sin evaluación inicial
                effectiveLatitude = dto.Latitude ?? coordinates[0].Latitude!.Value;
                effectiveLongitude = dto.Longitude ?? coordinates[0].Longitude!.Value;
                effectiveAreaHectares = dto.AreaHectares;
            }
        }
        else
        {
            if (dto.Latitude is null || dto.Longitude is null)
            {
                throw new ArgumentException("La latitud y longitud son requeridas.");
            }

            try
            {
                assessmentResult = await _soilAnalysisService.AnalyzePointAsync(
                    new AnalyzePointRequestDto
                    {
                        Latitude = dto.Latitude,
                        Longitude = dto.Longitude,
                        ParcelName = dto.Name,
                        EstimatedAreaHectares = dto.AreaHectares,
                    }
                );
            }
            catch (ArgumentOutOfRangeException)
            {
                // Fuera de cobertura: guardar el terreno igual sin evaluación inicial
            }

            effectiveLatitude = dto.Latitude.Value;
            effectiveLongitude = dto.Longitude.Value;
            effectiveAreaHectares = dto.AreaHectares;
        }

        var parcel = new Parcel
        {
            UserId = userId,
            Name = dto.Name.Trim(),
            CadastralId = dto.CadastralId?.Trim(),
            Latitude = effectiveLatitude,
            Longitude = effectiveLongitude,
            AreaHectares = effectiveAreaHectares,
            BoundaryGeoJson = dto.BoundaryGeoJson,
            Department = dto.Department?.Trim(),
            NearbyReference = dto.NearbyReference?.Trim(),
            CurrentUse = dto.CurrentUse,
            AnalysisReason = dto.AnalysisReason,
            AccessType = dto.AccessType,
            FloodHistory = dto.FloodHistory,
            WaterSources = dto.WaterSources?.ToList() ?? [],
            ExistingInfrastructure = dto.ExistingInfrastructure?.ToList() ?? [],
            Notes = dto.Notes?.Trim(),
            CreatedAt = DateTime.UtcNow,
        };

        if (assessmentResult != null)
        {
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
        }

        await _parcelRepository.AddAsync(parcel);
        await _parcelRepository.SaveChangesAsync();

        return MapToDetailDto(parcel, assessmentResult);
    }

    public async Task<PagedResultDto<ParcelListDto>> GetUserParcelsAsync(
        string userId,
        ParcelQueryDto query
    )
    {
        var (parcels, totalCount) = await _parcelRepository.GetPagedByUserIdAsync(
            userId,
            query.Page,
            query.PageSize,
            query.Search
        );

        var items = parcels
            .Select(p =>
            {
                var latestAssessment = p
                    .Assessments.OrderByDescending(a => a.EvaluatedAt)
                    .FirstOrDefault();

                var assessmentStatus = latestAssessment == null
                    ? "Sin evaluar"
                    : (p.UpdatedAt.HasValue && p.UpdatedAt.Value > latestAssessment.EvaluatedAt
                        ? "Desactualizada"
                        : "Vigente");

                return new ParcelListDto
                {
                    Id = p.Id,
                    Name = p.Name,
                    CadastralId = p.CadastralId,
                    Latitude = p.Latitude,
                    Longitude = p.Longitude,
                    AreaHectares = p.AreaHectares,
                    DominantSoilSymbol = latestAssessment?.DominantSoilUnit?.Symbol ?? "N/D",
                    DominantSoilName = latestAssessment?.DominantSoilUnit?.Name ?? "No evaluado",
                    AgriculturalScore = latestAssessment?.AgriculturalScore ?? 0,
                    LivestockScore = latestAssessment?.LivestockScore ?? 0,
                    AssessmentStatus = assessmentStatus,
                    CreatedAt = p.CreatedAt,
                    UpdatedAt = p.UpdatedAt,
                };
            })
            .ToList();

        return new PagedResultDto<ParcelListDto>
        {
            Items = items,
            Page = query.Page,
            PageSize = query.PageSize,
            TotalCount = totalCount,
            TotalPages = (int)Math.Ceiling(totalCount / (double)query.PageSize),
        };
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
                DominantSoilUnit = SoilAnalysisService.MapToDto(unit),
                AgriculturalScore = latestAssessment.AgriculturalScore,
                LivestockScore = latestAssessment.LivestockScore,
                ForestryScore = latestAssessment.ForestryScore,
                CarryingCapacity = latestAssessment.CarryingCapacity,
                ExecutiveSummary = latestAssessment.ExecutiveSummary,
                LimitingFactors = latestAssessment.LimitingFactors,
                RecommendedActions = latestAssessment.RecommendedActions,
                RecommendedCropList = SoilAnalysisService.SplitItems(unit.RecommendedCrops),
                RecommendedPastureList = SoilAnalysisService.SplitItems(unit.RecommendedPastures),
                EvaluatedAt = latestAssessment.EvaluatedAt,
            };
        }

        return MapToDetailDto(parcel, assessmentDto);
    }

    public async Task<ParcelDetailDto?> PatchParcelAsync(Guid id, string userId, PatchParcelDto dto)
    {
        var parcel = await _parcelRepository.GetTrackedWithAssessmentAsync(id);

        if (parcel == null || parcel.UserId != userId)
        {
            return null;
        }

        ParcelPatchMapper.Apply(parcel, dto);
        parcel.UpdatedAt = DateTime.UtcNow;

        await _parcelRepository.SaveChangesAsync();

        var latestAssessment = parcel
            .Assessments.OrderByDescending(a => a.EvaluatedAt)
            .FirstOrDefault();

        SoilAnalysisResultDto? latestAssessmentDto = null;
        if (latestAssessment != null)
        {
            latestAssessmentDto = new SoilAnalysisResultDto
            {
                Latitude = parcel.Latitude,
                Longitude = parcel.Longitude,
                AreaHectares = parcel.AreaHectares,
                DominantSoilUnit = SoilAnalysisService.MapToDto(latestAssessment.DominantSoilUnit!),
                AgriculturalScore = latestAssessment.AgriculturalScore,
                LivestockScore = latestAssessment.LivestockScore,
                ForestryScore = latestAssessment.ForestryScore,
                CarryingCapacity = latestAssessment.CarryingCapacity,
                ExecutiveSummary = latestAssessment.ExecutiveSummary,
                LimitingFactors = latestAssessment.LimitingFactors,
                RecommendedActions = latestAssessment.RecommendedActions,
                RecommendedCropList = SoilAnalysisService.SplitItems(
                    latestAssessment.DominantSoilUnit!.RecommendedCrops
                ),
                RecommendedPastureList = SoilAnalysisService.SplitItems(
                    latestAssessment.DominantSoilUnit.RecommendedPastures
                ),
                EvaluatedAt = latestAssessment.EvaluatedAt,
            };
        }

        return MapToDetailDto(parcel, latestAssessmentDto);
    }

    public async Task<ParcelDetailDto?> AssessParcelAsync(Guid id, string userId)
    {
        var parcel = await _parcelRepository.GetTrackedWithAssessmentAsync(id);

        if (parcel == null || parcel.UserId != userId)
        {
            return null;
        }

        SoilAnalysisResultDto assessmentResult;
        if (!string.IsNullOrWhiteSpace(parcel.BoundaryGeoJson))
        {
            var coordinates = SoilAnalysisService.ExtractCoordinatesFromGeoJsonPolygon(
                parcel.BoundaryGeoJson
            );
            if (coordinates == null || coordinates.Count < 3)
            {
                throw new ArgumentException(
                    "El formato de BoundaryGeoJson es inválido. Debe ser un objeto GeoJSON de tipo Polygon con al menos 3 vértices."
                );
            }

            assessmentResult = await _soilAnalysisService.AnalyzePolygonAsync(
                new AnalyzePolygonRequestDto
                {
                    Coordinates = coordinates,
                    ParcelName = parcel.Name,
                    CadastralId = parcel.CadastralId,
                }
            );
        }
        else
        {
            assessmentResult = await _soilAnalysisService.AnalyzePointAsync(
                new AnalyzePointRequestDto
                {
                    Latitude = parcel.Latitude,
                    Longitude = parcel.Longitude,
                    ParcelName = parcel.Name,
                    EstimatedAreaHectares = parcel.AreaHectares,
                }
            );
        }

        await _parcelRepository.AddAssessmentAsync(
            new ParcelAssessment
            {
                ParcelId = parcel.Id,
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
            }
        );

        await _parcelRepository.SaveChangesAsync();
        return MapToDetailDto(parcel, assessmentResult);
    }

    private static ParcelDetailDto MapToDetailDto(
        Parcel parcel,
        SoilAnalysisResultDto? latestAssessment
    )
    {
        return new ParcelDetailDto
        {
            Id = parcel.Id,
            Name = parcel.Name,
            CadastralId = parcel.CadastralId,
            Latitude = parcel.Latitude,
            Longitude = parcel.Longitude,
            AreaHectares = parcel.AreaHectares,
            BoundaryGeoJson = parcel.BoundaryGeoJson,
            Department = parcel.Department,
            NearbyReference = parcel.NearbyReference,
            CurrentUse = parcel.CurrentUse,
            AnalysisReason = parcel.AnalysisReason,
            AccessType = parcel.AccessType,
            FloodHistory = parcel.FloodHistory,
            WaterSources = parcel.WaterSources.ToList(),
            ExistingInfrastructure = parcel.ExistingInfrastructure.ToList(),
            Notes = parcel.Notes,
            CreatedAt = parcel.CreatedAt,
            UpdatedAt = parcel.UpdatedAt,
            LatestAssessment = latestAssessment,
            OwnerName = parcel.User?.FullName,
            OwnerEmail = parcel.User?.Email,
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
