using System.ComponentModel.DataAnnotations;

namespace TerraCorrientes.BusinessLayer.DTOs.Soils;

public class AnalyzePointRequestDto
{
    [Required(ErrorMessage = "La latitud es requerida")]
    [Range(-90.0, 90.0, ErrorMessage = "Latitud inválida (debe estar entre -90 y 90)")]
    public double? Latitude { get; set; }

    [Required(ErrorMessage = "La longitud es requerida")]
    [Range(-180.0, 180.0, ErrorMessage = "Longitud inválida (debe estar entre -180 y 180)")]
    public double? Longitude { get; set; }

    public string? ParcelName { get; set; }

    [Range(0.01, 1_000_000.0, ErrorMessage = "La superficie estimada debe ser mayor a 0 hectáreas")]
    public double? EstimatedAreaHectares { get; set; }
}

public class AnalyzePolygonRequestDto
{
    [Required(ErrorMessage = "Las coordenadas del polígono son requeridas")]
    [MinLength(3, ErrorMessage = "El polígono debe tener al menos 3 coordenadas")]
    public List<CoordinatePointDto> Coordinates { get; set; } = new();

    public string? ParcelName { get; set; }
    public string? CadastralId { get; set; }
}

public class CoordinatePointDto
{
    [Required(ErrorMessage = "La latitud del vértice es requerida")]
    [Range(-90.0, 90.0, ErrorMessage = "Latitud inválida")]
    public double? Latitude { get; set; }

    [Required(ErrorMessage = "La longitud del vértice es requerida")]
    [Range(-180.0, 180.0, ErrorMessage = "Longitud inválida")]
    public double? Longitude { get; set; }
}

public class SoilUnitDto
{
    public Guid Id { get; set; }
    public string Symbol { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Taxonomy { get; set; } = string.Empty;
    public string UsdaClass { get; set; } = string.Empty;
    public string SubclassLimitation { get; set; } = string.Empty;
    public string AgriculturalAptitude { get; set; } = string.Empty;
    public string LivestockAptitude { get; set; } = string.Empty;
    public string ForestryAptitude { get; set; } = string.Empty;
    public string SurfaceTexture { get; set; } = string.Empty;
    public string DrainageClass { get; set; } = string.Empty;
    public string PhRange { get; set; } = string.Empty;
    public string OrganicMatter { get; set; } = string.Empty;
    public string Permeability { get; set; } = string.Empty;
    public string FloodRisk { get; set; } = string.Empty;
    public string RecommendedCrops { get; set; } = string.Empty;
    public string RecommendedPastures { get; set; } = string.Empty;
    public string MainLimitations { get; set; } = string.Empty;
    public string AgronomicManagementTips { get; set; } = string.Empty;
    public string ColorHex { get; set; } = string.Empty;
    public double AreaTotalHectares { get; set; }
    public string BoundaryCoordinatesGeoJson { get; set; } = string.Empty;
}

public class SoilAnalysisResultDto
{
    public const string PreliminaryDisclaimer =
        "Evaluación preliminar y orientativa. No reemplaza el análisis de un profesional.";

    public double Latitude { get; set; }
    public double Longitude { get; set; }
    public double AreaHectares { get; set; }
    public SoilUnitDto DominantSoilUnit { get; set; } = null!;
    public int AgriculturalScore { get; set; } // 0 - 100
    public int LivestockScore { get; set; } // 0 - 100
    public int ForestryScore { get; set; } // 0 - 100
    public string CarryingCapacity { get; set; } = string.Empty;
    public string ExecutiveSummary { get; set; } = string.Empty;
    public string LimitingFactors { get; set; } = string.Empty;
    public string RecommendedActions { get; set; } = string.Empty;
    public List<string> RecommendedCropList { get; set; } = new();
    public List<string> RecommendedPastureList { get; set; } = new();
    public DateTime EvaluatedAt { get; set; }
    public string Disclaimer { get; set; } = PreliminaryDisclaimer;
}
