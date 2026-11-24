using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TerraCorrientes.BusinessLayer.DTOs.Parcels;
using TerraCorrientes.BusinessLayer.Services.Interfaces;

namespace TerraCorrientes.PresentationLayer.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    [Produces("application/json")]
    public class ParcelsController : ControllerBase
    {
        private readonly IParcelService _parcelService;
        private readonly IPdfReportService _pdfReportService;

        public ParcelsController(IParcelService parcelService, IPdfReportService pdfReportService)
        {
            _parcelService = parcelService;
            _pdfReportService = pdfReportService;
        }

        private string GetUserId()
        {
            return User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                ?? User.FindFirst("sub")?.Value
                ?? throw new UnauthorizedAccessException("Usuario no autenticado.");
        }

        /// <summary>
        /// Guarda una nueva parcela para el usuario autenticado y genera su evaluación inicial.
        /// </summary>
        [HttpPost]
        [ProducesResponseType(typeof(ParcelDetailDto), StatusCodes.Status201Created)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<IActionResult> CreateParcel([FromBody] CreateParcelDto dto)
        {
            var userId = GetUserId();
            var parcel = await _parcelService.CreateParcelAsync(userId, dto);
            return CreatedAtAction(nameof(GetParcelById), new { id = parcel.Id }, parcel);
        }

        /// <summary>
        /// Obtiene todas las parcelas guardadas por el usuario actual.
        /// </summary>
        [HttpGet]
        [ProducesResponseType(typeof(IReadOnlyList<ParcelListDto>), StatusCodes.Status200OK)]
        public async Task<IActionResult> GetUserParcels()
        {
            var userId = GetUserId();
            var parcels = await _parcelService.GetUserParcelsAsync(userId);
            return Ok(parcels);
        }

        /// <summary>
        /// Obtiene el detalle completo y diagnóstico agrológico de una parcela por su ID.
        /// </summary>
        [HttpGet("{id:guid}")]
        [ProducesResponseType(typeof(ParcelDetailDto), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> GetParcelById(Guid id)
        {
            var userId = GetUserId();
            var parcel = await _parcelService.GetParcelByIdAsync(id, userId);

            if (parcel == null)
            {
                return NotFound(
                    new { message = "Parcela no encontrada o no pertenece al usuario." }
                );
            }

            return Ok(parcel);
        }

        /// <summary>
        /// Genera y descarga el informe técnico oficial de la parcela en formato PDF.
        /// </summary>
        [HttpGet("{id:guid}/report")]
        [Produces("application/pdf")]
        [ProducesResponseType(typeof(FileContentResult), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> DownloadReportPdf(Guid id)
        {
            var userId = GetUserId();
            var parcel = await _parcelService.GetParcelByIdAsync(id, userId);

            if (parcel == null)
            {
                return NotFound(new { message = "Parcela no encontrada." });
            }

            var clientName = User.FindFirst(ClaimTypes.Name)?.Value ?? "Titular de Parcela";
            var clientEmail =
                User.FindFirst(ClaimTypes.Email)?.Value ?? "cliente@terracorrientes.com";

            var pdfBytes = _pdfReportService.GenerateParcelReport(parcel, clientName, clientEmail);

            var fileName =
                $"Informe_TerraCorrientes_{parcel.Name.Replace(" ", "_")}_{DateTime.Now:yyyyMMdd}.pdf";
            return File(pdfBytes, "application/pdf", fileName);
        }

        /// <summary>
        /// Elimina una parcela guardada del usuario.
        /// </summary>
        [HttpDelete("{id:guid}")]
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> DeleteParcel(Guid id)
        {
            var userId = GetUserId();
            var success = await _parcelService.DeleteParcelAsync(id, userId);

            if (!success)
            {
                return NotFound(new { message = "Parcela no encontrada." });
            }

            return NoContent();
        }
    }
}
