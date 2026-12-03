using TerraCorrientes.DataAccessLayer.Enums;

namespace TerraCorrientes.DataAccessLayer.Models
{
    public class Parcel
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public string? UserId { get; set; }
        public ApplicationUser? User { get; set; }

        public string Name { get; set; } = "Mi Parcela";
        public string? CadastralId { get; set; }
        public double Latitude { get; set; }
        public double Longitude { get; set; }
        public double AreaHectares { get; set; }
        public string? BoundaryGeoJson { get; set; } // GeoJSON del polígono de la parcela (opcional)

        // Datos del formulario aportados por el usuario
        public string? Department { get; set; }
        public string? NearbyReference { get; set; }
        public LandUseType CurrentUse { get; set; } = LandUseType.Unknown;

        public AnalysisReasonType AnalysisReason { get; set; } = AnalysisReasonType.Unknown;
        public ParcelAccessType AccessType { get; set; } = ParcelAccessType.Unknown;
        public FloodHistoryType FloodHistory { get; set; } = FloodHistoryType.Unknown;
        public List<WaterSourceType> WaterSources { get; set; } = [];
        public List<InfrastructureType> ExistingInfrastructure { get; set; } = [];

        // Compatibilidad temporal con los contratos actuales de la API.
        public LandUseType Purpose { get; set; } = LandUseType.Unknown;
        public AvailabilityStatus Access { get; set; } = AvailabilityStatus.Unknown;
        public AvailabilityStatus Water { get; set; } = AvailabilityStatus.Unknown;
        public AvailabilityStatus Infrastructure { get; set; } = AvailabilityStatus.Unknown;
        public UserFloodingStatus Flooding { get; set; } = UserFloodingStatus.Unknown;
        public string? Notes { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedAt { get; set; }

        // Evaluaciones realizadas
        public ICollection<ParcelAssessment> Assessments { get; set; } =
            new List<ParcelAssessment>();
    }
}
