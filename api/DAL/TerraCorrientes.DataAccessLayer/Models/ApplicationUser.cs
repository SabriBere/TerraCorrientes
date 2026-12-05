using Microsoft.AspNetCore.Identity;

namespace TerraCorrientes.DataAccessLayer.Models;

public class ApplicationUser : IdentityUser
{
    public string FullName { get; set; } = string.Empty;
    public string? ProducerType { get; set; } // "Agropecuario", "Inversor", "Técnico", "Particular"
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navegación
    public ICollection<Parcel> Parcels { get; set; } = new List<Parcel>();
    public ICollection<RefreshToken> RefreshTokens { get; set; } = new List<RefreshToken>();
}
