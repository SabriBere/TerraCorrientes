using System.Net;

namespace TerraCorrientes.PresentationLayer.Middleware
{
    public class ExceptionHandler
    {
        private readonly RequestDelegate _next;

        //private readonly ILogger<ExceptionMiddleware> _logger;

        //Metodos async con manejo de excepciones

        public ExceptionHandler(RequestDelegate next)
        {
            _next = next;
            //_logger = logger;
        }

        private static Task HandleExceptionAsync(HttpContext context, Exception ex)
        {
            context.Response.ContentType = "application/json";
            context.Response.StatusCode = (int)HttpStatusCode.InternalServerError;
            var response = new { statusCode = context.Response.StatusCode, message = ex.Message };
            return context.Response.WriteAsJsonAsync(response);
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
    }
}
