using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;
using TerraCorrientes.BusinessLayer.DTOs.Soils;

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
    public DateTime CreatedAt { get; set; }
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
    public DateTime CreatedAt { get; set; }
    public SoilAnalysisResultDto? LatestAssessment { get; set; }

    [JsonIgnore]
    public string? OwnerName { get; set; }

    [JsonIgnore]
    public string? OwnerEmail { get; set; }
}
