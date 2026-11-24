using System.IdentityModel.Tokens.Jwt;
using Microsoft.Extensions.Options;
using TerraCorrientes.BusinessLayer.Options;
using TerraCorrientes.BusinessLayer.Services.Auth;
using TerraCorrientes.DataAccessLayer.Models;

namespace TerraCorrientes.UnitTests.Services;

public class JwtServiceTests
{
    private readonly JwtService _jwtService;

    public JwtServiceTests()
    {
        var settings = Microsoft.Extensions.Options.Options.Create(
            new JwtSettings
            {
                SecretKey = "TestSuperSecretKeyForTerraCorrientes202612345!",
                Issuer = "TestIssuer",
                Audience = "TestAudience",
                DurationInMinutes = 60,
            }
        );

        _jwtService = new JwtService(settings);
    }

    [Fact]
    public void GenerateToken_ValidUser_ReturnsValidJwtWithCleanClaims()
    {
        var user = new ApplicationUser
        {
            Id = Guid.NewGuid().ToString(),
            Email = "productor@corrientes.com",
            FullName = "Juan Correntino",
            ProducerType = "Agropecuario",
        };

        var token = _jwtService.GenerateToken(user, out var expiration);

        Assert.False(string.IsNullOrWhiteSpace(token));
        Assert.True(expiration > DateTime.UtcNow);

        var handler = new JwtSecurityTokenHandler();
        Assert.True(handler.CanReadToken(token));

        var jwtToken = handler.ReadJwtToken(token);
        Assert.Equal("TestIssuer", jwtToken.Issuer);
        Assert.Contains(jwtToken.Claims, c => c.Type == "sub" && c.Value == user.Id);
        Assert.Contains(
            jwtToken.Claims,
            c => c.Type == "email" && c.Value == "productor@corrientes.com"
        );
        Assert.Contains(
            jwtToken.Claims,
            c => c.Type == "producer_type" && c.Value == "Agropecuario"
        );
    }

    [Fact]
    public void GenerateToken_ShortSecretKey_ThrowsInvalidOperationException()
    {
        var badSettings = Microsoft.Extensions.Options.Options.Create(
            new JwtSettings { SecretKey = "short" }
        );
        var service = new JwtService(badSettings);
        var user = new ApplicationUser
        {
            Id = "1",
            Email = "a@b.com",
            FullName = "Test",
        };

        Assert.Throws<InvalidOperationException>(() => service.GenerateToken(user, out _));
    }
}
