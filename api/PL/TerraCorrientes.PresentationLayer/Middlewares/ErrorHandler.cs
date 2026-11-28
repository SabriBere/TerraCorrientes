using Microsoft.AspNetCore.Mvc;
using TerraCorrientes.BusinessLayer.Exceptions;

namespace TerraCorrientes.PresentationLayer.Middleware;

public class ExceptionHandler
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ExceptionHandler> _logger;
    private readonly IHostEnvironment _environment;

    public ExceptionHandler(
        RequestDelegate next,
        ILogger<ExceptionHandler> logger,
        IHostEnvironment environment
    )
    {
        _next = next;
        _logger = logger;
        _environment = environment;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception ex)
        {
            await HandleExceptionAsync(context, ex);
        }
    }

    private async Task HandleExceptionAsync(HttpContext context, Exception ex)
    {
        var (statusCode, title, detail) = ex switch
        {
            ArgumentOutOfRangeException => (
                StatusCodes.Status422UnprocessableEntity,
                "Coordenadas fuera del área de cobertura",
                ex.Message
            ),
            ArgumentException => (
                StatusCodes.Status400BadRequest,
                "Solicitud inválida",
                ex.Message
            ),
            InvalidOperationException => (
                StatusCodes.Status400BadRequest,
                "Operación no válida",
                ex.Message
            ),
            UnauthorizedAccessException => (
                StatusCodes.Status401Unauthorized,
                "No autorizado",
                ex.Message
            ),
            RefreshTokenConcurrencyException => (
                StatusCodes.Status409Conflict,
                "Renovación en curso",
                ex.Message
            ),
            KeyNotFoundException => (
                StatusCodes.Status404NotFound,
                "Recurso no encontrado",
                ex.Message
            ),
            _ => (
                StatusCodes.Status500InternalServerError,
                "Error interno del servidor",
                _environment.IsDevelopment()
                    ? ex.Message
                    : "Ocurrió un error inesperado al procesar la solicitud."
            ),
        };

        if (statusCode >= 500)
        {
            _logger.LogError(
                ex,
                "Error no controlado en {Method} {Path}",
                context.Request.Method,
                context.Request.Path
            );
        }
        else
        {
            _logger.LogWarning(
                "Error de negocio ({StatusCode}) en {Method} {Path}: {Message}",
                statusCode,
                context.Request.Method,
                context.Request.Path,
                ex.Message
            );
        }

        if (context.Response.HasStarted)
        {
            return;
        }

        var problem = new ProblemDetails
        {
            Status = statusCode,
            Title = title,
            Detail = detail,
            Instance = context.Request.Path,
        };
        problem.Extensions["message"] = detail;

        context.Response.StatusCode = statusCode;
        context.Response.ContentType = "application/problem+json";
        await context.Response.WriteAsJsonAsync(problem);
    }
}
