using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;
using TerraCorrientes.BusinessLayer.DTOs.Soils;
using TerraCorrientes.DataAccessLayer.Enums;

namespace TerraCorrientes.BusinessLayer.DTOs.Parcels;

public class ParcelQueryDto
{
    [Range(1, int.MaxValue, ErrorMessage = "La página debe ser mayor o igual a 1")]
    public int Page { get; set; } = 1;

    [Range(1, 100, ErrorMessage = "El tamaño de página debe estar entre 1 y 100")]
    public int PageSize { get; set; } = 12;

    [StringLength(100)]
    public string? Search { get; set; }
}

public class PagedResultDto<T>
{
    public IReadOnlyList<T> Items { get; set; } = [];
    public int Page { get; set; }
    public int PageSize { get; set; }
    public int TotalCount { get; set; }
    public int TotalPages { get; set; }
}

public class CreateParcelDto
{
    [Required(ErrorMessage = "El nombre de la parcela es requerido")]
    [StringLength(100, MinimumLength = 2)]
    public string Name { get; set; } = "Mi Parcela";

    [StringLength(50)]
    public string? CadastralId { get; set; }

    [Required(ErrorMessage = "La latitud es requerida")]
    [Range(-90.0, 90.0, ErrorMessage = "Latitud inválida")]
    public double? Latitude { get; set; }

    [Required(ErrorMessage = "La longitud es requerida")]
    [Range(-180.0, 180.0, ErrorMessage = "Longitud inválida")]
    public double? Longitude { get; set; }

    [Range(0.01, 1_000_000.0, ErrorMessage = "La superficie debe ser mayor a 0 hectáreas")]
    public double AreaHectares { get; set; } = 1.0;

    public string? BoundaryGeoJson { get; set; }

    [StringLength(100)]
    public string? Department { get; set; }

    [EnumDataType(typeof(LandUseType))]
    public LandUseType CurrentUse { get; set; } = LandUseType.Unknown;

    [StringLength(1000)]
    public string? Notes { get; set; }

    [StringLength(200)]
    public string? NearbyReference { get; set; }

    [EnumDataType(typeof(AnalysisReasonType))]
    public AnalysisReasonType AnalysisReason { get; set; } = AnalysisReasonType.Unknown;

    [EnumDataType(typeof(ParcelAccessType))]
    public ParcelAccessType AccessType { get; set; } = ParcelAccessType.Unknown;

    [EnumDataType(typeof(FloodHistoryType))]
    public FloodHistoryType FloodHistory { get; set; } = FloodHistoryType.Unknown;

    public List<WaterSourceType> WaterSources { get; set; } = [];

    public List<InfrastructureType> ExistingInfrastructure { get; set; } = [];
}

public class PatchParcelDto
{
    [StringLength(100, MinimumLength = 2)]
    public string? Name { get; set; }

    [StringLength(50)]
    public string? CadastralId { get; set; }

    [Range(-90.0, 90.0, ErrorMessage = "Latitud inválida")]
    public double? Latitude { get; set; }

    [Range(-180.0, 180.0, ErrorMessage = "Longitud inválida")]
    public double? Longitude { get; set; }

    [Range(0.01, 1_000_000.0, ErrorMessage = "La superficie debe ser mayor a 0 hectáreas")]
    public double? AreaHectares { get; set; }

    public string? BoundaryGeoJson { get; set; }

    [StringLength(100)]
    public string? Department { get; set; }

    [EnumDataType(typeof(LandUseType))]
    public LandUseType? CurrentUse { get; set; }

    [StringLength(1000)]
    public string? Notes { get; set; }

    [StringLength(200)]
    public string? NearbyReference { get; set; }

    [EnumDataType(typeof(AnalysisReasonType))]
    public AnalysisReasonType? AnalysisReason { get; set; }

    [EnumDataType(typeof(ParcelAccessType))]
    public ParcelAccessType? AccessType { get; set; }

    [EnumDataType(typeof(FloodHistoryType))]
    public FloodHistoryType? FloodHistory { get; set; }

    public List<WaterSourceType>? WaterSources { get; set; }

    public List<InfrastructureType>? ExistingInfrastructure { get; set; }
}

public class ParcelListDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? CadastralId { get; set; }
    public double Latitude { get; set; }
    public double Longitude { get; set; }
    public double AreaHectares { get; set; }
    public string DominantSoilSymbol { get; set; } = string.Empty;
    public string DominantSoilName { get; set; } = string.Empty;
    public int AgriculturalScore { get; set; }
    public int LivestockScore { get; set; }
    public string AssessmentStatus { get; set; } = "Sin evaluar";
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}

public class ParcelDetailDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? CadastralId { get; set; }
    public double Latitude { get; set; }
    public double Longitude { get; set; }
    public double AreaHectares { get; set; }
    public string? BoundaryGeoJson { get; set; }
    public string? Department { get; set; }
    public LandUseType CurrentUse { get; set; }
    public string? Notes { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public SoilAnalysisResultDto? LatestAssessment { get; set; }

    [JsonIgnore]
    public string? OwnerName { get; set; }

    [JsonIgnore]
    public string? OwnerEmail { get; set; }

    public string? NearbyReference { get; set; }
    public AnalysisReasonType AnalysisReason { get; set; }
    public ParcelAccessType AccessType { get; set; }
    public FloodHistoryType FloodHistory { get; set; }
    public IReadOnlyList<WaterSourceType> WaterSources { get; set; } = [];
    public IReadOnlyList<InfrastructureType> ExistingInfrastructure { get; set; } = [];
}
