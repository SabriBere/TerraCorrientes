using Microsoft.AspNetCore.Identity;

namespace TerraCorrientes.DataAccessLayer.Models
{
    public class ApplicationUser : IdentityUser
    {
        public string FullName { get; set; } = string.Empty;
        public string? ProducerType { get; set; } // "Agropecuario", "Inversor", "Técnico", "Particular"
        public string? PhoneNumberCustom { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Navegación
        public ICollection<Parcel> Parcels { get; set; } = new List<Parcel>();
    }
}
