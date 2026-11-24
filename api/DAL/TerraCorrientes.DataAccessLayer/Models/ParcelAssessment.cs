namespace TerraCorrientes.DataAccessLayer.Models
{
    public class ParcelAssessment
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public Guid ParcelId { get; set; }
        public Parcel? Parcel { get; set; }

        public Guid DominantSoilUnitId { get; set; }
        public SoilUnit? DominantSoilUnit { get; set; }

        public int AgriculturalScore { get; set; } // 0 a 100
        public int LivestockScore { get; set; } // 0 a 100
        public int ForestryScore { get; set; } // 0 a 100
        public string CarryingCapacity { get; set; } = string.Empty; // "0.8 a 1.2 EV/ha/año"

        public string ExecutiveSummary { get; set; } = string.Empty;
        public string LimitingFactors { get; set; } = string.Empty;
        public string RecommendedActions { get; set; } = string.Empty;

        public DateTime EvaluatedAt { get; set; } = DateTime.UtcNow;
    }
}
