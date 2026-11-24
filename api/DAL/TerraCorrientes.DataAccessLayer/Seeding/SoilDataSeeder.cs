using Microsoft.EntityFrameworkCore;
using TerraCorrientes.DataAccessLayer.Data;
using TerraCorrientes.DataAccessLayer.Models;

namespace TerraCorrientes.DataAccessLayer.Seeding
{
    public static class SoilDataSeeder
    {
        public static async Task SeedAsync(TerraCorrientesDbContext context)
        {
            if (await context.SoilUnits.AnyAsync())
            {
                return; // Ya fue inicializado
            }

            var units = new List<SoilUnit>
            {
                new SoilUnit
                {
                    Id = Guid.Parse("11111111-1111-1111-1111-111111111111"),
                    Symbol = "EG",
                    Name = "Complejo Ensenada Grande / Santa Ana",
                    Taxonomy = "Paleudalf / Hapludalf",
                    UsdaClass = "IIIe",
                    SubclassLimitation = "e (Erosión hídrica en lomadas) / s (Acidez y fertilidad)",
                    AgriculturalAptitude = "Alta para frutales, mandioca y horticultura",
                    LivestockAptitude = "Buena para pasturas subtropicales de lomada",
                    ForestryAptitude = "Muy Alta (Eucalyptus grandis, Pinus elliottii)",
                    SurfaceTexture = "Franco-arenosa",
                    DrainageClass = "Bueno a algo excesivo",
                    PhRange = "5.0 - 5.8",
                    OrganicMatter = "1.2% - 1.8%",
                    Permeability = "Moderadamente rápida",
                    FloodRisk = "Nulo",
                    RecommendedCrops =
                        "Cítricos (Naranja, Mandarina, Limón), Mandioca, Batata, Pimiento, Tomate bajo cubierta",
                    RecommendedPastures =
                        "Brachiaria brizantha cv. Marandú, Panicum maximum cv. Gatton, Digitaria decumbens (Pangola)",
                    MainLimitations =
                        "Acidez superficial, baja capacidad de retención de nutrientes, susceptibilidad a erosión hídrica en pendientes",
                    AgronomicManagementTips =
                        "Aplicación de enmienda calcárea (encalado con dolomita) para elevar pH a >6.0. Incorporación de abonos verdes y mulching. Siembra en curvas de nivel para control de erosión.",
                    ColorHex = "#d5b76c",
                    AreaTotalHectares = 28000,
                    MinLat = -27.52,
                    MaxLat = -27.38,
                    MinLon = -58.75,
                    MaxLon = -58.55,
                    BoundaryCoordinatesGeoJson =
                        "{\"type\":\"Polygon\",\"coordinates\":[[[-58.75,-27.38],[-58.55,-27.38],[-58.55,-27.52],[-58.75,-27.52],[-58.75,-27.38]]]}",
                },
                new SoilUnit
                {
                    Id = Guid.Parse("22222222-2222-2222-2222-222222222222"),
                    Symbol = "Rch",
                    Name = "Serie Riachuelo",
                    Taxonomy = "Argiudol ácuico / Planosol",
                    UsdaClass = "IVw",
                    SubclassLimitation = "w (Exceso de agua y drenaje deficiente)",
                    AgriculturalAptitude = "Baja a Moderada (arroz con riego o verdeos de verano)",
                    LivestockAptitude = "Muy Buena (pasturas tolerantes a encharcamiento)",
                    ForestryAptitude = "Moderada (especies adaptadas a anegabilidad temporal)",
                    SurfaceTexture = "Franco-limosa a arcillosa",
                    DrainageClass = "Pobremente drenado a imperfecto",
                    PhRange = "5.6 - 6.2",
                    OrganicMatter = "2.2% - 3.0%",
                    Permeability = "Lenta (subsuelo arcilloso B2t denso)",
                    FloodRisk = "Frecuente en cañadas y depresiones",
                    RecommendedCrops = "Arroz con manejo de agua, verdeos estacionales de verano",
                    RecommendedPastures =
                        "Setaria sphacelata cv. Kazungula, Brachiaria humidicola, Paspalum notatum, Trifolium repens",
                    MainLimitations =
                        "Drenaje impedido, napa freática oscilante superficial, compactación subsuperficial",
                    AgronomicManagementTips =
                        "Construcción de zanjas de desagüe o camellones. Rotación con pasturas megatérmicas. Evitar sobrepastoreo en temporada húmeda.",
                    ColorHex = "#5b9d76",
                    AreaTotalHectares = 35000,
                    MinLat = -27.65,
                    MaxLat = -27.50,
                    MinLon = -58.85,
                    MaxLon = -58.65,
                    BoundaryCoordinatesGeoJson =
                        "{\"type\":\"Polygon\",\"coordinates\":[[[-58.85,-27.50],[-58.65,-27.50],[-58.65,-27.65],[-58.85,-27.65],[-58.85,-27.50]]]}",
                },
                new SoilUnit
                {
                    Id = Guid.Parse("33333333-3333-3333-3333-333333333333"),
                    Symbol = "TB",
                    Name = "Serie Tres Bocas / Terraza del Paraná",
                    Taxonomy = "Argiudol típico a vértico",
                    UsdaClass = "IIIw",
                    SubclassLimitation = "w (Drenaje moderado y subsuelo plástico)",
                    AgriculturalAptitude =
                        "Moderada a Alta (horticultura intensiva, maíz, zapallo)",
                    LivestockAptitude = "Excelente (alta producción de biomasa forrajera)",
                    ForestryAptitude = "Buena",
                    SurfaceTexture = "Franco a franco-limosa",
                    DrainageClass = "Moderadamente bien drenado",
                    PhRange = "5.8 - 6.5",
                    OrganicMatter = "2.5% - 3.4%",
                    Permeability = "Moderada",
                    FloodRisk = "Ocasional ante lluvias extremas (>150mm)",
                    RecommendedCrops = "Maíz para silo, Sorgo granífero, Sandía, Melón, Zapallo",
                    RecommendedPastures =
                        "Chloris gayana (Rhodes grass), Panicum coloratum, Paspalum notatum",
                    MainLimitations = "Plasticidad en húmedo, ventana de laboreo reducida",
                    AgronomicManagementTips =
                        "Labranza conservacionista para evitar pie de arado. Fertilización nitrogenada estratégica y rotación pastura-cultivo anual.",
                    ColorHex = "#a8ca80",
                    AreaTotalHectares = 22000,
                    MinLat = -27.55,
                    MaxLat = -27.42,
                    MinLon = -58.88,
                    MaxLon = -58.75,
                    BoundaryCoordinatesGeoJson =
                        "{\"type\":\"Polygon\",\"coordinates\":[[[-58.88,-27.42],[-58.75,-27.42],[-58.75,-27.55],[-58.88,-27.55],[-58.88,-27.42]]]}",
                },
                new SoilUnit
                {
                    Id = Guid.Parse("44444444-4444-4444-4444-444444444444"),
                    Symbol = "Somb",
                    Name = "Serie El Sombrero",
                    Taxonomy = "Argiudol típico",
                    UsdaClass = "II",
                    SubclassLimitation = "Ninguna severa (Clase II - Alta calidad agropecuaria)",
                    AgriculturalAptitude = "Muy Alta (máxima versatilidad agrícola provincial)",
                    LivestockAptitude = "Excelente (invernada intensiva y tambo)",
                    ForestryAptitude = "Muy Alta",
                    SurfaceTexture = "Franca",
                    DrainageClass = "Bueno",
                    PhRange = "6.0 - 6.8",
                    OrganicMatter = "2.8% - 4.0%",
                    Permeability = "Moderada",
                    FloodRisk = "Nulo",
                    RecommendedCrops =
                        "Soja, Maíz de primera y segunda, Avena/Raigrás forrajero invernal, Girasol, Arveja",
                    RecommendedPastures =
                        "Alfalfa adaptada sin latencia, Trébol blanco, Festuca templada, Panicum maximum",
                    MainLimitations =
                        "Demanda reposición continua de fósforo tras cosechas intensivas",
                    AgronomicManagementTips =
                        "Siembra directa continua, monitoreo de fósforo disponible (Bray), rotación de cultivos gramíneas/leguminosas.",
                    ColorHex = "#cfe6a8",
                    AreaTotalHectares = 31000,
                    MinLat = -27.75,
                    MaxLat = -27.58,
                    MinLon = -58.80,
                    MaxLon = -58.60,
                    BoundaryCoordinatesGeoJson =
                        "{\"type\":\"Polygon\",\"coordinates\":[[[-58.80,-27.58],[-58.60,-27.58],[-58.60,-27.75],[-58.80,-27.75],[-58.80,-27.58]]]}",
                },
                new SoilUnit
                {
                    Id = Guid.Parse("55555555-5555-5555-5555-555555555555"),
                    Symbol = "PCP",
                    Name = "Planicie Costera e Islas del Río Paraná",
                    Taxonomy = "Psamacuente / Fluvisol",
                    UsdaClass = "VIw",
                    SubclassLimitation = "w (Riesgo severo de inundación fluvial periódica)",
                    AgriculturalAptitude = "No Agrícola (alto riesgo hídrico)",
                    LivestockAptitude =
                        "Regular a Buena estacional (pastoreo en estiaje o bajante)",
                    ForestryAptitude = "Especies riparias (Sauce criollo, Álamo)",
                    SurfaceTexture = "Arenosa a areno-limosa",
                    DrainageClass = "Pobre a muy pobre",
                    PhRange = "6.2 - 7.2",
                    OrganicMatter = "1.0% - 2.0%",
                    Permeability = "Rápida en estratos arenosos",
                    FloodRisk = "Frecuente (dependiente del régimen hidrométrico del Paraná)",
                    RecommendedCrops = "Ninguno extensivo (huerta comunitaria elevada estacional)",
                    RecommendedPastures =
                        "Canutillo (Echinochloa polystachya), Paspalum repens, pastizales de bañado",
                    MainLimitations =
                        "Crecidas extraordinarias del río Paraná, napa freática aflorante, fragilidad de ribera",
                    AgronomicManagementTips =
                        "Destinar a pastoreo estacional en bajante y conservación del ecosistema de humedales costeros.",
                    ColorHex = "#9fd0c8",
                    AreaTotalHectares = 15000,
                    MinLat = -27.50,
                    MaxLat = -27.40,
                    MinLon = -58.90,
                    MaxLon = -58.80,
                    BoundaryCoordinatesGeoJson =
                        "{\"type\":\"Polygon\",\"coordinates\":[[[-58.90,-27.40],[-58.80,-27.40],[-58.80,-27.50],[-58.90,-27.50],[-58.90,-27.40]]]}",
                },
            };

            await context.SoilUnits.AddRangeAsync(units);
            await context.SaveChangesAsync();
        }
    }
}
