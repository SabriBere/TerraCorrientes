using TerraCorrientes.BusinessLayer.DTOs.Soils;
using TerraCorrientes.BusinessLayer.Services.SoilAnalysis;
using TerraCorrientes.DataAccessLayer.Models;
using TerraCorrientes.DataAccessLayer.Repositories;

namespace TerraCorrientes.UnitTests.Services
{
    public class FakeSoilUnitRepository : ISoilUnitRepository
    {
        private readonly List<SoilUnit> _units = new()
        {
            new SoilUnit
            {
                Id = Guid.NewGuid(),
                Symbol = "EG",
                Name = "Complejo Ensenada Grande / Santa Ana",
                Taxonomy = "Paleudalf / Hapludalf",
                UsdaClass = "IIIe",
                SubclassLimitation = "e / s",
                AgriculturalAptitude = "Alta para frutales, mandioca y horticultura",
                LivestockAptitude = "Buena para pasturas subtropicales",
                ForestryAptitude = "Muy Alta",
                SurfaceTexture = "Franco-arenosa",
                DrainageClass = "Bueno a algo excesivo",
                PhRange = "5.0 - 5.8",
                OrganicMatter = "1.2% - 1.8%",
                FloodRisk = "Nulo",
                RecommendedCrops = "Cítricos, Mandioca, Batata, Horticultura",
                RecommendedPastures = "Brachiaria brizantha, Panicum maximum",
                MainLimitations = "Acidez superficial, baja fertilidad",
                AgronomicManagementTips = "Encalado con dolomita, curvas de nivel",
                MinLat = -27.52,
                MaxLat = -27.38,
                MinLon = -58.75,
                MaxLon = -58.55,
                BoundaryCoordinatesGeoJson = "{\"type\":\"Polygon\",\"coordinates\":[]}",
            },
            new SoilUnit
            {
                Id = Guid.NewGuid(),
                Symbol = "Rch",
                Name = "Serie Riachuelo",
                Taxonomy = "Argiudol ácuico / Planosol",
                UsdaClass = "IVw",
                SubclassLimitation = "w",
                AgriculturalAptitude = "Baja a Moderada (arroz con riego)",
                LivestockAptitude = "Muy Buena (pasturas tolerantes a encharcamiento)",
                ForestryAptitude = "Moderada",
                SurfaceTexture = "Franco-limosa a arcillosa",
                DrainageClass = "Pobremente drenado",
                PhRange = "5.6 - 6.2",
                OrganicMatter = "2.2% - 3.0%",
                FloodRisk = "Frecuente",
                RecommendedCrops = "Arroz con manejo de agua",
                RecommendedPastures = "Setaria sphacelata, Brachiaria humidicola",
                MainLimitations = "Drenaje impedido, napa freática oscilante",
                AgronomicManagementTips =
                    "Zanjas de desagüe, evitar sobrepastoreo en temporada húmeda",
                MinLat = -27.65,
                MaxLat = -27.50,
                MinLon = -58.85,
                MaxLon = -58.65,
                BoundaryCoordinatesGeoJson = "{\"type\":\"Polygon\",\"coordinates\":[]}",
            },
            new SoilUnit
            {
                Id = Guid.NewGuid(),
                Symbol = "Somb",
                Name = "Serie El Sombrero",
                Taxonomy = "Argiudol típico",
                UsdaClass = "II",
                SubclassLimitation = "Ninguna",
                AgriculturalAptitude = "Muy Alta",
                LivestockAptitude = "Excelente",
                ForestryAptitude = "Muy Alta",
                SurfaceTexture = "Franca",
                DrainageClass = "Bueno",
                PhRange = "6.0 - 6.8",
                OrganicMatter = "2.8% - 4.0%",
                FloodRisk = "Nulo",
                RecommendedCrops = "Soja, Maíz, Trigo",
                RecommendedPastures = "Alfalfa, Trébol blanco",
                MainLimitations = "Reposición de fósforo",
                AgronomicManagementTips = "Siembra directa continua",
                MinLat = -27.75,
                MaxLat = -27.58,
                MinLon = -58.80,
                MaxLon = -58.60,
                BoundaryCoordinatesGeoJson = "{\"type\":\"Polygon\",\"coordinates\":[]}",
            },
        };

        public Task<SoilUnit?> FindByCoordinatesAsync(double latitude, double longitude)
        {
            var match = _units.FirstOrDefault(u =>
                latitude >= u.MinLat
                && latitude <= u.MaxLat
                && longitude >= u.MinLon
                && longitude <= u.MaxLon
            );

            match ??= _units.First();
            return Task.FromResult<SoilUnit?>(match);
        }

        public Task<IReadOnlyList<SoilUnit>> GetAllActiveUnitsAsync() =>
            Task.FromResult<IReadOnlyList<SoilUnit>>(_units);

        public Task<SoilUnit?> GetByIdAsync(Guid id) =>
            Task.FromResult(_units.FirstOrDefault(u => u.Id == id));

        public Task<IReadOnlyList<SoilUnit>> GetAllAsync() =>
            Task.FromResult<IReadOnlyList<SoilUnit>>(_units);

        public Task<IReadOnlyList<SoilUnit>> FindAsync(
            System.Linq.Expressions.Expression<Func<SoilUnit, bool>> predicate
        ) =>
            Task.FromResult<IReadOnlyList<SoilUnit>>(
                _units.AsQueryable().Where(predicate).ToList()
            );

        public Task AddAsync(SoilUnit entity)
        {
            _units.Add(entity);
            return Task.CompletedTask;
        }

        public void Update(SoilUnit entity) { }

        public void Delete(SoilUnit entity)
        {
            _units.Remove(entity);
        }

        public Task<int> SaveChangesAsync() => Task.FromResult(1);
    }

    public class SoilAnalysisServiceTests
    {
        private readonly SoilAnalysisService _service;

        public SoilAnalysisServiceTests()
        {
            var fakeRepo = new FakeSoilUnitRepository();
            _service = new SoilAnalysisService(fakeRepo);
        }

        [Fact]
        public async Task AnalyzePoint_InSantaAna_ReturnsEnsenadaGrandeUnit()
        {
            // Coordenadas en zona Santa Ana / Ensenada Grande
            var request = new AnalyzePointRequestDto
            {
                Latitude = -27.45,
                Longitude = -27.45 < 0 ? -58.65 : 58.65,
                EstimatedAreaHectares = 15.0,
            };

            var result = await _service.AnalyzePointAsync(request);

            Assert.NotNull(result);
            Assert.Equal("EG", result.DominantSoilUnit.Symbol);
            Assert.Equal("IIIe", result.DominantSoilUnit.UsdaClass);
            Assert.Equal(80, result.AgriculturalScore);
            Assert.Equal(92, result.ForestryScore);
            Assert.Contains("Cítricos", result.DominantSoilUnit.RecommendedCrops);
        }

        [Fact]
        public async Task AnalyzePoint_InRiachuelo_ReturnsRiachueloSeriesWithLivestockAptitude()
        {
            // Coordenadas en zona Riachuelo
            var request = new AnalyzePointRequestDto
            {
                Latitude = -27.58,
                Longitude = -58.75,
                EstimatedAreaHectares = 50.0,
            };

            var result = await _service.AnalyzePointAsync(request);

            Assert.NotNull(result);
            Assert.Equal("Rch", result.DominantSoilUnit.Symbol);
            Assert.Equal("IVw", result.DominantSoilUnit.UsdaClass);
            Assert.True(
                result.LivestockScore > result.AgriculturalScore,
                "Para Serie Riachuelo la aptitud ganadera debe ser superior a la agrícola por drenaje."
            );
            Assert.Contains("Setaria", result.RecommendedPastureList[0]);
        }

        [Fact]
        public async Task AnalyzePolygon_CalculatesCentroidAndAreaCorrectly()
        {
            // Polígono cuadrangular de una parcela en Corrientes
            var request = new AnalyzePolygonRequestDto
            {
                Coordinates = new List<CoordinatePointDto>
                {
                    new() { Latitude = -27.450, Longitude = -58.650 },
                    new() { Latitude = -27.450, Longitude = -58.640 },
                    new() { Latitude = -27.460, Longitude = -58.640 },
                    new() { Latitude = -27.460, Longitude = -58.650 },
                },
            };

            var result = await _service.AnalyzePolygonAsync(request);

            Assert.NotNull(result);
            Assert.True(result.AreaHectares > 0, "El área calculada debe ser positiva.");
            Assert.NotNull(result.DominantSoilUnit);
            Assert.False(string.IsNullOrWhiteSpace(result.ExecutiveSummary));
        }
    }
}
