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
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Evaluaciones realizadas
        public ICollection<ParcelAssessment> Assessments { get; set; } =
            new List<ParcelAssessment>();
    }
}
