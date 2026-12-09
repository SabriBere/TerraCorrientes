using System.Security.Claims;
using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TerraCorrientes.BusinessLayer.DTOs.Parcels;
using TerraCorrientes.BusinessLayer.Services.Interfaces;

namespace TerraCorrientes.PresentationLayer.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
[Produces("application/json")]
public class ParcelsController : ControllerBase
{
    private static readonly Regex UnsafeFileNameChars = new(
        @"[^a-zA-Z0-9_-]",
        RegexOptions.Compiled
    );
    private static readonly TimeZoneInfo ArgentinaTimeZone = ResolveArgentinaTimeZone();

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
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status422UnprocessableEntity)]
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
    [ProducesResponseType(typeof(PagedResultDto<ParcelListDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetUserParcels([FromQuery] ParcelQueryDto query)
    {
        var userId = GetUserId();
        var parcels = await _parcelService.GetUserParcelsAsync(userId, query);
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
            return NotFound(new { message = "Parcela no encontrada o no pertenece al usuario." });
        }

        return Ok(parcel);
    }

    /// <summary>
    /// Actualiza los datos de una parcela existente del usuario autenticado.
    /// </summary>
    [HttpPatch("{id:guid}")]
    [ProducesResponseType(typeof(ParcelDetailDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> PatchParcel(Guid id, [FromBody] PatchParcelDto dto)
    {
        var userId = GetUserId();
        var parcel = await _parcelService.PatchParcelAsync(id, userId, dto);

        if (parcel == null)
        {
            return NotFound(new { message = "Parcela no encontrada o no pertenece al usuario." });
        }

        return Ok(parcel);
    }

    /// <summary>
    /// Genera una nueva evaluación preliminar con la geometría actual de la parcela.
    /// </summary>
    [HttpPost("{id:guid}/assess")]
    [ProducesResponseType(typeof(ParcelDetailDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status422UnprocessableEntity)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> AssessParcel(Guid id)
    {
        var userId = GetUserId();
        var parcel = await _parcelService.AssessParcelAsync(id, userId);

        if (parcel == null)
        {
            return NotFound(new { message = "Parcela no encontrada o no pertenece al usuario." });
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

        var clientName =
            parcel.OwnerName
            ?? User.FindFirst(ClaimTypes.Name)?.Value
            ?? User.FindFirst("name")?.Value
            ?? "Titular de Parcela";
        var clientEmail =
            parcel.OwnerEmail
            ?? User.FindFirst(ClaimTypes.Email)?.Value
            ?? User.FindFirst("email")?.Value
            ?? "No informado";

        var pdfBytes = _pdfReportService.GenerateParcelReport(parcel, clientName, clientEmail);

        var safeName = SanitizeFileName(parcel.Name);
        var argentinaDate = TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, ArgentinaTimeZone);
        var fileName = $"Informe_TerraCorrientes_{safeName}_{argentinaDate:yyyyMMdd}.pdf";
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

    private static string SanitizeFileName(string rawName)
    {
        var replaced = rawName.Trim().Replace(' ', '_');
        var clean = UnsafeFileNameChars.Replace(replaced, string.Empty);
        if (string.IsNullOrWhiteSpace(clean))
        {
            return "Parcela";
        }

        return clean.Length > 60 ? clean[..60] : clean;
    }

    private static TimeZoneInfo ResolveArgentinaTimeZone()
    {
        try
        {
            return TimeZoneInfo.FindSystemTimeZoneById("America/Argentina/Buenos_Aires");
        }
        catch (TimeZoneNotFoundException)
        {
            try
            {
                return TimeZoneInfo.FindSystemTimeZoneById("Argentina Standard Time");
            }
            catch (TimeZoneNotFoundException)
            {
                return TimeZoneInfo.CreateCustomTimeZone(
                    "ART",
                    TimeSpan.FromHours(-3),
                    "Hora de Argentina",
                    "Hora de Argentina"
                );
            }
        }
    }
}
