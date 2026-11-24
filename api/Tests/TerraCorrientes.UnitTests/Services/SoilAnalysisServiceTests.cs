using System.Text.Json;
using NetTopologySuite.Geometries;
using TerraCorrientes.BusinessLayer.DTOs.Soils;
using TerraCorrientes.BusinessLayer.Services.SoilAnalysis;
using TerraCorrientes.DataAccessLayer.Models;
using TerraCorrientes.DataAccessLayer.Repositories;
using TerraCorrientes.DataAccessLayer.Seeding;

namespace TerraCorrientes.UnitTests.Services;

public class FakeSoilUnitRepository : ISoilUnitRepository
{
    private readonly List<SoilUnit> _units = SoilDataSeeder.GetDefaultUnits().ToList();

    public Task<IReadOnlyList<SoilUnit>> FindCandidatesByCoordinatesAsync(
        double latitude,
        double longitude
    )
    {
        var matches = _units
            .Where(u =>
                latitude >= u.MinLat
                && latitude <= u.MaxLat
                && longitude >= u.MinLon
                && longitude <= u.MaxLon
            )
            .OrderBy(u => u.Symbol)
            .ToList();

        return Task.FromResult<IReadOnlyList<SoilUnit>>(matches);
    }

    public Task<IReadOnlyList<SoilUnit>> GetAllActiveUnitsAsync() =>
        Task.FromResult<IReadOnlyList<SoilUnit>>(_units.OrderBy(u => u.Symbol).ToList());

    public Task<SoilUnit?> GetByIdAsync(Guid id) =>
        Task.FromResult(_units.FirstOrDefault(u => u.Id == id));

    public Task<IReadOnlyList<SoilUnit>> GetAllAsync() =>
        Task.FromResult<IReadOnlyList<SoilUnit>>(_units);

    public Task<IReadOnlyList<SoilUnit>> FindAsync(
        System.Linq.Expressions.Expression<Func<SoilUnit, bool>> predicate
    ) => Task.FromResult<IReadOnlyList<SoilUnit>>(_units.AsQueryable().Where(predicate).ToList());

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
    public void AllSeededSoilUnits_HaveValidGeometriesAndZeroInteriorOverlap()
    {
        var units = SoilDataSeeder.GetDefaultUnits();
        var polygons = new List<(string Symbol, Polygon Polygon)>();

        foreach (var unit in units)
        {
            var poly = SoilAnalysisService.ParseGeoJsonPolygon(unit.BoundaryCoordinatesGeoJson);
            Assert.NotNull(poly);
            Assert.True(poly!.IsValid, $"La geometría de {unit.Symbol} debe ser válida.");
            Assert.True(poly.Area > 0, $"El área de {unit.Symbol} debe ser positiva.");
            polygons.Add((unit.Symbol, poly));
        }

        for (int i = 0; i < polygons.Count; i++)
        {
            for (int j = i + 1; j < polygons.Count; j++)
            {
                var intersection = polygons[i].Polygon.Intersection(polygons[j].Polygon);
                Assert.True(
                    intersection.Area < 1e-9,
                    $"Las unidades {polygons[i].Symbol} y {polygons[j].Symbol} se superponen (área: {intersection.Area})."
                );
            }
        }
    }

    [Fact]
    public async Task AnalyzePoint_InCorrientesCapitalDowntown_ReturnsTresBocasDeterministically()
    {
        var request = new AnalyzePointRequestDto
        {
            Latitude = -27.4698,
            Longitude = -58.8306,
            EstimatedAreaHectares = 5.0,
        };

        var result = await _service.AnalyzePointAsync(request);

        Assert.Equal("TB", result.DominantSoilUnit.Symbol);
        Assert.Equal("IIIw", result.DominantSoilUnit.UsdaClass);
        Assert.False(string.IsNullOrWhiteSpace(result.DominantSoilUnit.Permeability));
        Assert.True(result.DominantSoilUnit.AreaTotalHectares > 0);
    }

    [Fact]
    public async Task AnalyzePoint_InSantaAna_ReturnsEnsenadaGrandeUnit()
    {
        var request = new AnalyzePointRequestDto
        {
            Latitude = -27.45,
            Longitude = -58.65,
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

    [Theory]
    [InlineData(-27.58, -58.75)] // Sector oeste de la L de Riachuelo
    [InlineData(-27.54, -58.60)] // Sector este de la L de Riachuelo
    public async Task AnalyzePoint_InRiachuelo_ReturnsRiachueloSeriesWithLivestockAptitude(
        double lat,
        double lon
    )
    {
        var request = new AnalyzePointRequestDto
        {
            Latitude = lat,
            Longitude = lon,
            EstimatedAreaHectares = 50.0,
        };

        var result = await _service.AnalyzePointAsync(request);

        Assert.Equal("Rch", result.DominantSoilUnit.Symbol);
        Assert.Equal("IVw", result.DominantSoilUnit.UsdaClass);
        Assert.True(
            result.LivestockScore > result.AgriculturalScore,
            "Para Serie Riachuelo la aptitud ganadera debe ser superior a la agrícola por drenaje."
        );
        Assert.Contains("Setaria", result.RecommendedPastureList[0]);
    }

    [Fact]
    public async Task AnalyzePoint_InElSombrero_ReturnsClassIIWithHighestAgriculturalScore()
    {
        var request = new AnalyzePointRequestDto { Latitude = -27.66, Longitude = -58.77 };

        var result = await _service.AnalyzePointAsync(request);

        Assert.Equal("Somb", result.DominantSoilUnit.Symbol);
        Assert.Equal("II", result.DominantSoilUnit.UsdaClass);
        Assert.Equal(95, result.AgriculturalScore);
    }

    [Fact]
    public async Task AnalyzePoint_InParanaCoast_ReturnsCoastalPlain()
    {
        var request = new AnalyzePointRequestDto { Latitude = -27.46, Longitude = -58.87 };

        var result = await _service.AnalyzePointAsync(request);

        Assert.Equal("PCP", result.DominantSoilUnit.Symbol);
        Assert.Equal("VIw", result.DominantSoilUnit.UsdaClass);
    }

    [Theory]
    [InlineData(-34.6037, -58.3816)] // Buenos Aires
    [InlineData(35.6762, 139.6503)] // Tokio
    [InlineData(0.0, 0.0)] // Golfo de Guinea
    public async Task AnalyzePoint_OutsideCorrientes_ThrowsArgumentOutOfRangeException(
        double lat,
        double lon
    )
    {
        var request = new AnalyzePointRequestDto { Latitude = lat, Longitude = lon };

        await Assert.ThrowsAsync<ArgumentOutOfRangeException>(() =>
            _service.AnalyzePointAsync(request)
        );
    }

    [Fact]
    public async Task AnalyzePolygon_ClosedGeoJsonRing_CalculatesTrueCentroidWithoutBias()
    {
        // Polígono cerrado (repite el primer vértice al final, formato GeoJSON estándar)
        var request = new AnalyzePolygonRequestDto
        {
            Coordinates = new List<CoordinatePointDto>
            {
                new() { Latitude = -27.450, Longitude = -58.650 },
                new() { Latitude = -27.450, Longitude = -58.640 },
                new() { Latitude = -27.460, Longitude = -58.640 },
                new() { Latitude = -27.460, Longitude = -58.650 },
                new() { Latitude = -27.450, Longitude = -58.650 }, // Cierre repetido
            },
        };

        var result = await _service.AnalyzePolygonAsync(request);

        Assert.Equal("EG", result.DominantSoilUnit.Symbol);
        Assert.Equal(-27.455, result.Latitude, precision: 3);
        Assert.Equal(-58.645, result.Longitude, precision: 3);
        Assert.True(result.AreaHectares > 100 && result.AreaHectares < 120);
    }

    [Fact]
    public async Task AnalyzePolygon_LessThanThreePoints_ThrowsArgumentException()
    {
        var request = new AnalyzePolygonRequestDto
        {
            Coordinates = new List<CoordinatePointDto>
            {
                new() { Latitude = -27.45, Longitude = -58.65 },
                new() { Latitude = -27.46, Longitude = -58.66 },
            },
        };

        await Assert.ThrowsAsync<ArgumentException>(() => _service.AnalyzePolygonAsync(request));
    }

    [Fact]
    public async Task GetSoilsGeoJson_ReturnsValidFeatureCollectionWithFiveUnits()
    {
        var geoJson = await _service.GetSoilsGeoJsonAsync();
        using var doc = JsonDocument.Parse(geoJson);

        Assert.Equal("FeatureCollection", doc.RootElement.GetProperty("type").GetString());
        Assert.Equal(5, doc.RootElement.GetProperty("features").GetArrayLength());
    }
}
