using Microsoft.AspNetCore.Mvc;

namespace TerraCorrientes.PresentationLayer.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class HealthController : ControllerBase
    {
        [HttpGet]
        public IActionResult GetHealth()
        {
            return Ok(new { status = "Healthy", version = ApiVersion.Current });
        }
    }
}
