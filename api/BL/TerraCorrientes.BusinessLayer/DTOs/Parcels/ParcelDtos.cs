using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;
using TerraCorrientes.BusinessLayer.DTOs.Soils;
using TerraCorrientes.DataAccessLayer.Enums;

namespace TerraCorrientes.BusinessLayer.DTOs.Parcels;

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

    [EnumDataType(typeof(LandUseType))]
    public LandUseType Purpose { get; set; } = LandUseType.Unknown;

    [EnumDataType(typeof(AvailabilityStatus))]
    public AvailabilityStatus Access { get; set; } = AvailabilityStatus.Unknown;

    [EnumDataType(typeof(AvailabilityStatus))]
    public AvailabilityStatus Water { get; set; } = AvailabilityStatus.Unknown;

    [EnumDataType(typeof(AvailabilityStatus))]
    public AvailabilityStatus Infrastructure { get; set; } = AvailabilityStatus.Unknown;

    [EnumDataType(typeof(UserFloodingStatus))]
    public UserFloodingStatus Flooding { get; set; } = UserFloodingStatus.Unknown;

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

public class UpdateParcelDto
{
    [Required(ErrorMessage = "El nombre de la parcela es requerido")]
    [StringLength(100, MinimumLength = 2)]
    public string Name { get; set; } = string.Empty;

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

    [EnumDataType(typeof(LandUseType))]
    public LandUseType Purpose { get; set; } = LandUseType.Unknown;

    [EnumDataType(typeof(AvailabilityStatus))]
    public AvailabilityStatus Access { get; set; } = AvailabilityStatus.Unknown;

    [EnumDataType(typeof(AvailabilityStatus))]
    public AvailabilityStatus Water { get; set; } = AvailabilityStatus.Unknown;

    [EnumDataType(typeof(AvailabilityStatus))]
    public AvailabilityStatus Infrastructure { get; set; } = AvailabilityStatus.Unknown;

    [EnumDataType(typeof(UserFloodingStatus))]
    public UserFloodingStatus Flooding { get; set; } = UserFloodingStatus.Unknown;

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
    public LandUseType Purpose { get; set; }
    public AvailabilityStatus Access { get; set; }
    public AvailabilityStatus Water { get; set; }
    public AvailabilityStatus Infrastructure { get; set; }
    public UserFloodingStatus Flooding { get; set; }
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
