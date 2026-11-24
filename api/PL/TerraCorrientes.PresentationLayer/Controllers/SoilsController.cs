using Microsoft.AspNetCore.Mvc;
using TerraCorrientes.BusinessLayer.DTOs.Soils;
using TerraCorrientes.BusinessLayer.Services.Interfaces;

namespace TerraCorrientes.PresentationLayer.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Produces("application/json")]
    public class SoilsController : ControllerBase
    {
        private readonly ISoilAnalysisService _soilAnalysisService;

        public SoilsController(ISoilAnalysisService soilAnalysisService)
        {
            _soilAnalysisService = soilAnalysisService;
        }

        /// <summary>
        /// Obtiene todas las unidades cartográficas de suelo del INTA disponibles en Corrientes.
        /// </summary>
        [HttpGet("units")]
        [ProducesResponseType(typeof(IReadOnlyList<SoilUnitDto>), StatusCodes.Status200OK)]
        public async Task<IActionResult> GetAllUnits()
        {
            var units = await _soilAnalysisService.GetAllUnitsAsync();
            return Ok(units);
        }

        /// <summary>
        /// Obtiene el detalle técnico de una unidad de suelo específica por ID.
        /// </summary>
        [HttpGet("units/{id:guid}")]
        [ProducesResponseType(typeof(SoilUnitDto), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> GetUnitById(Guid id)
        {
            var unit = await _soilAnalysisService.GetUnitByIdAsync(id);
            if (unit == null)
            {
                return NotFound(new { message = "Unidad de suelo no encontrada." });
            }
            return Ok(unit);
        }

        /// <summary>
        /// Analiza la aptitud agrológica de un punto por coordenadas (Latitud, Longitud).
        /// </summary>
        [HttpPost("analyze-point")]
        [ProducesResponseType(typeof(SoilAnalysisResultDto), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<IActionResult> AnalyzePoint([FromBody] AnalyzePointRequestDto request)
        {
            try
            {
                var result = await _soilAnalysisService.AnalyzePointAsync(request);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        /// <summary>
        /// Analiza la aptitud agrológica de una parcela delimitada por un polígono de coordenadas.
        /// </summary>
        [HttpPost("analyze-polygon")]
        [ProducesResponseType(typeof(SoilAnalysisResultDto), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<IActionResult> AnalyzePolygon([FromBody] AnalyzePolygonRequestDto request)
        {
            try
            {
                var result = await _soilAnalysisService.AnalyzePolygonAsync(request);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        /// <summary>
        /// Devuelve una colección FeatureCollection en formato GeoJSON con todas las capas de suelos de Corrientes para pintar en el mapa.
        /// </summary>
        [HttpGet("geojson")]
        [Produces("application/geo+json", "application/json")]
        [ProducesResponseType(typeof(string), StatusCodes.Status200OK)]
        public async Task<IActionResult> GetSoilsGeoJson()
        {
            var geoJson = await _soilAnalysisService.GetSoilsGeoJsonAsync();
            return Content(geoJson, "application/geo+json");
        }
    }
}
