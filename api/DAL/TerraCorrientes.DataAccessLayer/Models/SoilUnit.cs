namespace TerraCorrientes.DataAccessLayer.Models
{
    public class SoilUnit
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public string Symbol { get; set; } = string.Empty; // Ej: "Rch", "EG", "TB", "Somb", "PCP"
        public string Name { get; set; } = string.Empty; // Ej: "Serie Riachuelo", "Complejo Ensenada Grande"
        public string Taxonomy { get; set; } = string.Empty; // Ej: "Argiudol ácuico", "Paleudalf"
        public string UsdaClass { get; set; } = string.Empty; // Ej: "IVw", "IIIe", "II"
        public string SubclassLimitation { get; set; } = string.Empty; // "w" (agua/drenaje), "e" (erosión), "s" (suelo/acidez)
        public string AgriculturalAptitude { get; set; } = string.Empty; // "Muy Alta", "Moderada", "Baja", "No Agrícola"
        public string LivestockAptitude { get; set; } = string.Empty; // "Excelente", "Buena para pasturas tolerantes", etc.
        public string ForestryAptitude { get; set; } = string.Empty; // "Apto Eucalyptus grandis / Pinus elliottii"
        public string SurfaceTexture { get; set; } = string.Empty; // "Franco-arenosa", "Arcillosa", "Arenosa"
        public string DrainageClass { get; set; } = string.Empty; // "Pobre", "Moderado", "Bueno", "Excesivo"
        public string PhRange { get; set; } = string.Empty; // "5.2 - 6.0"
        public string OrganicMatter { get; set; } = string.Empty; // "1.8% - 2.5%"
        public string Permeability { get; set; } = string.Empty; // "Lenta", "Moderada", "Rápida"
        public string FloodRisk { get; set; } = string.Empty; // "Frecuente", "Ocasional", "Nulo"
        public string RecommendedCrops { get; set; } = string.Empty; // "Cítricos, Mandioca, Maíz, Horticultura"
        public string RecommendedPastures { get; set; } = string.Empty; // "Brachiaria humidicola, Setaria sphacelata, Paspalum"
        public string MainLimitations { get; set; } = string.Empty; // "Acidez superficial, baja fertilidad, drenaje impedido"
        public string AgronomicManagementTips { get; set; } = string.Empty; // Recomendaciones de manejo agronómico
        public string ColorHex { get; set; } = "#a8ca80"; // Color para visualización en mapa
        public double AreaTotalHectares { get; set; } // Superficie estimada en la región

        // Geometría GeoJSON (Polígono o MultiPolígono)
        public string BoundaryCoordinatesGeoJson { get; set; } = string.Empty;

        // Bounding box para búsqueda geoespacial rápida
        public double MinLat { get; set; }
        public double MaxLat { get; set; }
        public double MinLon { get; set; }
        public double MaxLon { get; set; }
    }
}
