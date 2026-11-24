namespace TerraCorrientes.BusinessLayer.Options;

public class JwtSettings
{
    public const string SectionName = "JwtSettings";

    public string SecretKey { get; set; } = string.Empty;
    public string Issuer { get; set; } = "TerraCorrientesApi";
    public string Audience { get; set; } = "TerraCorrientesClient";
    public int DurationInMinutes { get; set; } = 1440;
}
