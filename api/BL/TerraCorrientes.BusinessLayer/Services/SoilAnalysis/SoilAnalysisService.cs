using System.Text.Json;
using TerraCorrientes.BusinessLayer.DTOs.Soils;
using TerraCorrientes.BusinessLayer.Services.Interfaces;
using TerraCorrientes.DataAccessLayer.Models;
using TerraCorrientes.DataAccessLayer.Repositories;

namespace TerraCorrientes.BusinessLayer.Services.SoilAnalysis
{
    public class SoilAnalysisService : ISoilAnalysisService
    {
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
            var soilUnit = await _soilUnitRepository.FindByCoordinatesAsync(
                request.Latitude,
                request.Longitude
            );

            if (soilUnit == null)
            {
                throw new InvalidOperationException(
                    "No se encontró información cartográfica para las coordenadas especificadas."
                );
            }

            var area = request.EstimatedAreaHectares ?? 1.0;
            return CalculateAssessment(soilUnit, request.Latitude, request.Longitude, area);
        }

        public async Task<SoilAnalysisResultDto> AnalyzePolygonAsync(
            AnalyzePolygonRequestDto request
        )
        {
            if (request.Coordinates == null || request.Coordinates.Count < 3)
            {
                throw new ArgumentException(
                    "El polígono debe tener al menos 3 coordenadas para delimitar una parcela."
                );
            }

            // Calcular centroide del polígono
            var centerLat = request.Coordinates.Average(c => c.Latitude);
            var centerLon = request.Coordinates.Average(c => c.Longitude);

            // Calcular superficie aproximada en hectáreas utilizando la fórmula del área geodésica / Shoelace en metros
            var areaHectares = CalculatePolygonAreaInHectares(request.Coordinates);

            var soilUnit = await _soilUnitRepository.FindByCoordinatesAsync(centerLat, centerLon);

            if (soilUnit == null)
            {
                throw new InvalidOperationException(
                    "No se encontró información de suelo para la zona delimitada."
                );
            }

            return CalculateAssessment(soilUnit, centerLat, centerLon, areaHectares);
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
                                color = unit.ColorHex,
                                ph = unit.PhRange,
                                drainage = unit.DrainageClass,
                            },
                            geometry = geometryObj,
                        }
                    );
                }
                catch
                {
                    // Fallback si la geometría no es JSON válido
                }
            }

            var featureCollection = new { type = "FeatureCollection", features };

            return JsonSerializer.Serialize(
                featureCollection,
                new JsonSerializerOptions { PropertyNamingPolicy = JsonNamingPolicy.CamelCase }
            );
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
                case "Somb": // Serie El Sombrero (Clase II)
                    agScore = 95;
                    liveScore = 90;
                    foreScore = 88;
                    carryingCapacity = "1.2 a 1.6 EV/ha/año (Alta receptividad)";
                    break;
                case "EG": // Ensenada Grande (Clase IIIe)
                    agScore = 80;
                    liveScore = 75;
                    foreScore = 92;
                    carryingCapacity = "0.8 a 1.1 EV/ha/año";
                    break;
                case "TB": // Tres Bocas (Clase IIIw)
                    agScore = 72;
                    liveScore = 85;
                    foreScore = 70;
                    carryingCapacity = "0.9 a 1.3 EV/ha/año";
                    break;
                case "Rch": // Serie Riachuelo (Clase IVw)
                    agScore = 48;
                    liveScore = 82;
                    foreScore = 55;
                    carryingCapacity = "0.7 a 1.0 EV/ha/año (Pasturas hidromórficas)";
                    break;
                case "PCP": // Planicie Costera (Clase VIw)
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

            var crops = unit
                .RecommendedCrops.Split(new[] { ',', ';' }, StringSplitOptions.RemoveEmptyEntries)
                .Select(c => c.Trim())
                .ToList();

            var pastures = unit
                .RecommendedPastures.Split(
                    new[] { ',', ';' },
                    StringSplitOptions.RemoveEmptyEntries
                )
                .Select(p => p.Trim())
                .ToList();

            return new SoilAnalysisResultDto
            {
                Latitude = lat,
                Longitude = lon,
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
                RecommendedCropList = crops,
                RecommendedPastureList = pastures,
                EvaluatedAt = DateTime.UtcNow,
            };
        }

        private static double CalculatePolygonAreaInHectares(List<CoordinatePointDto> coords)
        {
            if (coords.Count < 3)
                return 1.0;

            // Algoritmo de Shoelace en coordenadas geográficas aproximado en metros cuadrados
            const double metersPerDegreeLat = 111320.0;
            double avgLat = coords.Average(c => c.Latitude) * Math.PI / 180.0;
            double metersPerDegreeLon = 111320.0 * Math.Cos(avgLat);

            double areaSqMeters = 0.0;
            for (int i = 0; i < coords.Count; i++)
            {
                int j = (i + 1) % coords.Count;
                double xi = coords[i].Longitude * metersPerDegreeLon;
                double yi = coords[i].Latitude * metersPerDegreeLat;
                double xj = coords[j].Longitude * metersPerDegreeLon;
                double yj = coords[j].Latitude * metersPerDegreeLat;

                areaSqMeters += (xi * yj) - (xj * yi);
            }

            areaSqMeters = Math.Abs(areaSqMeters) / 2.0;
            double hectares = areaSqMeters / 10000.0;
            return Math.Max(0.01, hectares);
        }

        private static SoilUnitDto MapToDto(SoilUnit unit)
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
                FloodRisk = unit.FloodRisk,
                RecommendedCrops = unit.RecommendedCrops,
                RecommendedPastures = unit.RecommendedPastures,
                MainLimitations = unit.MainLimitations,
                AgronomicManagementTips = unit.AgronomicManagementTips,
                ColorHex = unit.ColorHex,
                BoundaryCoordinatesGeoJson = unit.BoundaryCoordinatesGeoJson,
            };
        }
    }
}
