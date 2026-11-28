namespace TerraCorrientes.BusinessLayer.Options;

public class JwtSettings
{
    public const string SectionName = "JwtSettings";

    public string SecretKey { get; set; } = string.Empty;
    public string Issuer { get; set; } = "TerraCorrientesApi";
    public string Audience { get; set; } = "TerraCorrientesClient";
    public int AccessTokenDurationInMinutes { get; set; } = 15;
    public int RefreshTokenDurationInMinutes { get; set; } = 7 * 24 * 60;
    public int AbsoluteSessionDurationInMinutes { get; set; } = 30 * 24 * 60;
    public int RefreshTokenReuseGracePeriodInSeconds { get; set; } = 10;
}
