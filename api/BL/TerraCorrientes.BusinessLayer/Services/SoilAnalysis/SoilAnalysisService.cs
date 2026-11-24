using System.Text.Json;
using NetTopologySuite.Geometries;
using TerraCorrientes.BusinessLayer.DTOs.Soils;
using TerraCorrientes.BusinessLayer.Services.Interfaces;
using TerraCorrientes.DataAccessLayer.Models;
using TerraCorrientes.DataAccessLayer.Repositories;

namespace TerraCorrientes.BusinessLayer.Services.SoilAnalysis;

public class SoilAnalysisService : ISoilAnalysisService
{
    private static readonly GeometryFactory GeometryFactory = new(new PrecisionModel(), 4326);
    private readonly ISoilUnitRepository _soilUnitRepository;

    public SoilAnalysisService(ISoilUnitRepository soilUnitRepository)
    {
        _soilUnitRepository = soilUnitRepository;
    }

    public async Task<IReadOnlyList<SoilUnitDto>> GetAllUnitsAsync()
    {
        var units = await _soilUnitRepository.GetAllActiveUnitsAsync();
        return units.Select(MapToDto).ToList();
    }

    public async Task<SoilUnitDto?> GetUnitByIdAsync(Guid id)
    {
        var unit = await _soilUnitRepository.GetByIdAsync(id);
        return unit == null ? null : MapToDto(unit);
    }

    public async Task<SoilAnalysisResultDto> AnalyzePointAsync(AnalyzePointRequestDto request)
    {
        if (request.Latitude is null || request.Longitude is null)
        {
            throw new ArgumentException("La latitud y longitud son requeridas.");
        }

        var latitude = request.Latitude.Value;
        var longitude = request.Longitude.Value;

        var candidates = await _soilUnitRepository.FindCandidatesByCoordinatesAsync(
            latitude,
            longitude
        );

        var point = GeometryFactory.CreatePoint(new Coordinate(longitude, latitude));
        SoilUnit? matchedUnit = null;

        foreach (var candidate in candidates)
        {
            var polygon = ParseGeoJsonPolygon(candidate.BoundaryCoordinatesGeoJson);
            if (polygon != null && polygon.Covers(point))
            {
                matchedUnit = candidate;
                break;
            }
        }

        if (matchedUnit == null)
        {
            throw new ArgumentOutOfRangeException(
                paramName: null,
                $"Las coordenadas ingresadas (Lat: {latitude:F4}, Lon: {longitude:F4}) están fuera del área de cobertura actual (Ciudad de Corrientes y alrededores: Lat -27.75 a -27.38, Lon -58.90 a -58.55)."
            );
        }

        var area = request.EstimatedAreaHectares ?? 1.0;
        return CalculateAssessment(matchedUnit, latitude, longitude, area);
    }

    public async Task<SoilAnalysisResultDto> AnalyzePolygonAsync(AnalyzePolygonRequestDto request)
    {
        if (request.Coordinates == null || request.Coordinates.Count < 3)
        {
            throw new ArgumentException(
                "El polígono debe tener al menos 3 coordenadas para delimitar una parcela."
            );
        }

        if (request.Coordinates.Any(c => c.Latitude is null || c.Longitude is null))
        {
            throw new ArgumentException(
                "Todas las coordenadas del polígono deben incluir latitud y longitud válidas."
            );
        }

        var parcelPolygon = BuildPolygonFromCoordinates(request.Coordinates);
        if (parcelPolygon == null || parcelPolygon.IsEmpty || parcelPolygon.Area <= 0)
        {
            throw new ArgumentException(
                "Las coordenadas enviadas no conforman un polígono geométricamente válido."
            );
        }

        var centroid = parcelPolygon.Centroid;
        var centerLat = centroid.Y;
        var centerLon = centroid.X;
        var areaHectares = CalculatePolygonAreaInHectares(parcelPolygon);

        // Evaluar intersección geométrica real contra todas las unidades cartográficas activas
        var allUnits = await _soilUnitRepository.GetAllActiveUnitsAsync();
        SoilUnit? dominantUnit = null;
        double maxIntersectionArea = 0.0;

        foreach (var unit in allUnits)
        {
            var unitPolygon = ParseGeoJsonPolygon(unit.BoundaryCoordinatesGeoJson);
            if (unitPolygon == null || !unitPolygon.Intersects(parcelPolygon))
            {
                continue;
            }

            var intersection = unitPolygon.Intersection(parcelPolygon);
            if (intersection.Area > maxIntersectionArea)
            {
                maxIntersectionArea = intersection.Area;
                dominantUnit = unit;
            }
        }

        if (dominantUnit == null)
        {
            throw new ArgumentOutOfRangeException(
                paramName: null,
                "La parcela delimitada se encuentra fuera del área de cobertura actual (Ciudad de Corrientes y alrededores)."
            );
        }

        return CalculateAssessment(dominantUnit, centerLat, centerLon, areaHectares);
    }

    public async Task<string> GetSoilsGeoJsonAsync()
    {
        var units = await _soilUnitRepository.GetAllActiveUnitsAsync();
        var features = new List<object>();

        foreach (var unit in units)
        {
            try
            {
                var geometryObj = JsonSerializer.Deserialize<JsonElement>(
                    unit.BoundaryCoordinatesGeoJson
                );

                features.Add(
                    new
                    {
                        type = "Feature",
                        id = unit.Id,
                        properties = new
                        {
                            symbol = unit.Symbol,
                            name = unit.Name,
                            taxonomy = unit.Taxonomy,
                            usdaClass = unit.UsdaClass,
                            agriculturalAptitude = unit.AgriculturalAptitude,
                            livestockAptitude = unit.LivestockAptitude,
                            permeability = unit.Permeability,
                            color = unit.ColorHex,
                            ph = unit.PhRange,
                            drainage = unit.DrainageClass,
                        },
                        geometry = geometryObj,
                    }
                );
            }
            catch (JsonException)
            {
                // Ignorar geometrías con JSON malformado
            }
        }

        var featureCollection = new { type = "FeatureCollection", features };

        return JsonSerializer.Serialize(
            featureCollection,
            new JsonSerializerOptions { PropertyNamingPolicy = JsonNamingPolicy.CamelCase }
        );
    }

    internal static Polygon? ParseGeoJsonPolygon(string? geoJson)
    {
        if (string.IsNullOrWhiteSpace(geoJson))
        {
            return null;
        }

        try
        {
            using var doc = JsonDocument.Parse(geoJson);
            var root = doc.RootElement;

            if (
                !root.TryGetProperty("type", out var typeProp)
                || !string.Equals(
                    typeProp.GetString(),
                    "Polygon",
                    StringComparison.OrdinalIgnoreCase
                )
            )
            {
                return null;
            }

            if (
                !root.TryGetProperty("coordinates", out var coordsProp)
                || coordsProp.ValueKind != JsonValueKind.Array
                || coordsProp.GetArrayLength() == 0
            )
            {
                return null;
            }

            var outerRing = coordsProp[0];
            if (outerRing.ValueKind != JsonValueKind.Array || outerRing.GetArrayLength() < 3)
            {
                return null;
            }

            var points = new List<CoordinatePointDto>();
            foreach (var coordElement in outerRing.EnumerateArray())
            {
                if (
                    coordElement.ValueKind != JsonValueKind.Array
                    || coordElement.GetArrayLength() < 2
                )
                {
                    return null;
                }

                var lon = coordElement[0].GetDouble();
                var lat = coordElement[1].GetDouble();
                points.Add(new CoordinatePointDto { Latitude = lat, Longitude = lon });
            }

            return BuildPolygonFromCoordinates(points);
        }
        catch (Exception)
        {
            return null;
        }
    }

    internal static List<CoordinatePointDto>? ExtractCoordinatesFromGeoJsonPolygon(string? geoJson)
    {
        var polygon = ParseGeoJsonPolygon(geoJson);
        if (polygon == null)
        {
            return null;
        }

        var ringCoords = polygon.ExteriorRing.Coordinates;
        // Excluir el vértice de cierre repetido al final
        var count = ringCoords.Length > 1 ? ringCoords.Length - 1 : ringCoords.Length;
        var result = new List<CoordinatePointDto>(count);
        for (int i = 0; i < count; i++)
        {
            result.Add(
                new CoordinatePointDto { Latitude = ringCoords[i].Y, Longitude = ringCoords[i].X }
            );
        }

        return result;
    }

    private static Polygon? BuildPolygonFromCoordinates(List<CoordinatePointDto> coords)
    {
        if (coords.Count < 3)
        {
            return null;
        }

        var ringCoords = new List<Coordinate>(coords.Count + 1);
        foreach (var c in coords)
        {
            var coord = new Coordinate(c.Longitude!.Value, c.Latitude!.Value);
            if (ringCoords.Count == 0 || !ringCoords[^1].Equals2D(coord))
            {
                ringCoords.Add(coord);
            }
        }

        // Eliminar cierre duplicado previo si el último es igual al primero para contar vértices distintos
        if (ringCoords.Count > 1 && ringCoords[^1].Equals2D(ringCoords[0]))
        {
            ringCoords.RemoveAt(ringCoords.Count - 1);
        }

        if (ringCoords.Count < 3)
        {
            return null;
        }

        // Cerrar el anillo explícitamente como requiere NTS
        ringCoords.Add(ringCoords[0].Copy());

        var polygon = GeometryFactory.CreatePolygon(ringCoords.ToArray());
        if (!polygon.IsValid)
        {
            var repaired = polygon.Buffer(0);
            if (repaired is Polygon validPoly)
            {
                return validPoly;
            }
        }

        return polygon;
    }

    private static double CalculatePolygonAreaInHectares(Polygon polygon)
    {
        var ring = polygon.ExteriorRing.Coordinates;
        var vertexCount = ring.Length > 1 ? ring.Length - 1 : ring.Length;
        if (vertexCount < 3)
        {
            return 0.01;
        }

        const double metersPerDegreeLat = 111320.0;
        double avgLatRad = polygon.Centroid.Y * Math.PI / 180.0;
        double metersPerDegreeLon = 111320.0 * Math.Cos(avgLatRad);

        double areaSqMeters = 0.0;
        for (int i = 0; i < vertexCount; i++)
        {
            int j = (i + 1) % vertexCount;
            double xi = ring[i].X * metersPerDegreeLon;
            double yi = ring[i].Y * metersPerDegreeLat;
            double xj = ring[j].X * metersPerDegreeLon;
            double yj = ring[j].Y * metersPerDegreeLat;

            areaSqMeters += (xi * yj) - (xj * yi);
        }

        areaSqMeters = Math.Abs(areaSqMeters) / 2.0;
        double hectares = areaSqMeters / 10000.0;
        return Math.Max(0.01, hectares);
    }

    private static SoilAnalysisResultDto CalculateAssessment(
        SoilUnit unit,
        double lat,
        double lon,
        double areaHa
    )
    {
        int agScore;
        int liveScore;
        int foreScore;
        string carryingCapacity;

        switch (unit.Symbol)
        {
            case "Somb":
                agScore = 95;
                liveScore = 90;
                foreScore = 88;
                carryingCapacity = "1.2 a 1.6 EV/ha/año (Alta receptividad)";
                break;
            case "EG":
                agScore = 80;
                liveScore = 75;
                foreScore = 92;
                carryingCapacity = "0.8 a 1.1 EV/ha/año";
                break;
            case "TB":
                agScore = 72;
                liveScore = 85;
                foreScore = 70;
                carryingCapacity = "0.9 a 1.3 EV/ha/año";
                break;
            case "Rch":
                agScore = 48;
                liveScore = 82;
                foreScore = 55;
                carryingCapacity = "0.7 a 1.0 EV/ha/año (Pasturas hidromórficas)";
                break;
            case "PCP":
                agScore = 15;
                liveScore = 45;
                foreScore = 30;
                carryingCapacity = "0.3 a 0.5 EV/ha/año (Pastoreo estacional)";
                break;
            default:
                agScore = 60;
                liveScore = 70;
                foreScore = 60;
                carryingCapacity = "0.7 a 1.0 EV/ha/año";
                break;
        }

        return new SoilAnalysisResultDto
        {
            Latitude = Math.Round(lat, 6),
            Longitude = Math.Round(lon, 6),
            AreaHectares = Math.Round(areaHa, 2),
            DominantSoilUnit = MapToDto(unit),
            AgriculturalScore = agScore,
            LivestockScore = liveScore,
            ForestryScore = foreScore,
            CarryingCapacity = carryingCapacity,
            ExecutiveSummary =
                $"La parcela se emplaza predominantemente sobre la unidad {unit.Name} ({unit.Symbol}). Presenta capacidad de uso USDA {unit.UsdaClass} con limitaciones asociadas a {unit.SubclassLimitation}. Aptitud agrícola: {unit.AgriculturalAptitude}; aptitud ganadera: {unit.LivestockAptitude}.",
            LimitingFactors = unit.MainLimitations,
            RecommendedActions = unit.AgronomicManagementTips,
            RecommendedCropList = SplitItems(unit.RecommendedCrops),
            RecommendedPastureList = SplitItems(unit.RecommendedPastures),
            EvaluatedAt = DateTime.UtcNow,
        };
    }

    internal static List<string> SplitItems(string raw)
    {
        return raw.Split(new[] { ',', ';' }, StringSplitOptions.RemoveEmptyEntries)
            .Select(item => item.Trim())
            .Where(item => !string.IsNullOrWhiteSpace(item))
            .ToList();
    }

    internal static SoilUnitDto MapToDto(SoilUnit unit)
    {
        return new SoilUnitDto
        {
            Id = unit.Id,
            Symbol = unit.Symbol,
            Name = unit.Name,
            Taxonomy = unit.Taxonomy,
            UsdaClass = unit.UsdaClass,
            SubclassLimitation = unit.SubclassLimitation,
            AgriculturalAptitude = unit.AgriculturalAptitude,
            LivestockAptitude = unit.LivestockAptitude,
            ForestryAptitude = unit.ForestryAptitude,
            SurfaceTexture = unit.SurfaceTexture,
            DrainageClass = unit.DrainageClass,
            PhRange = unit.PhRange,
            OrganicMatter = unit.OrganicMatter,
            Permeability = unit.Permeability,
            FloodRisk = unit.FloodRisk,
            RecommendedCrops = unit.RecommendedCrops,
            RecommendedPastures = unit.RecommendedPastures,
            MainLimitations = unit.MainLimitations,
            AgronomicManagementTips = unit.AgronomicManagementTips,
            ColorHex = unit.ColorHex,
            AreaTotalHectares = unit.AreaTotalHectares,
            BoundaryCoordinatesGeoJson = unit.BoundaryCoordinatesGeoJson,
        };
    }
}
