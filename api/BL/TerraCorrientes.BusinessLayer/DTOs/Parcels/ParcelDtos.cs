using System.ComponentModel.DataAnnotations;
using TerraCorrientes.BusinessLayer.DTOs.Soils;

namespace TerraCorrientes.BusinessLayer.DTOs.Parcels
{
    public class CreateParcelDto
    {
        [Required(ErrorMessage = "El nombre de la parcela es requerido")]
        [StringLength(100)]
        public string Name { get; set; } = "Mi Parcela";

        public string? CadastralId { get; set; }

        [Required]
        public double Latitude { get; set; }

        [Required]
        public double Longitude { get; set; }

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
    }
}
