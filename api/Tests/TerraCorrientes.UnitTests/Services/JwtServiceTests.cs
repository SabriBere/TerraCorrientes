using System.IdentityModel.Tokens.Jwt;
using Microsoft.Extensions.Configuration;
using TerraCorrientes.BusinessLayer.Services.Auth;
using TerraCorrientes.DataAccessLayer.Models;

namespace TerraCorrientes.UnitTests.Services
{
    public class JwtServiceTests
    {
        private readonly JwtService _jwtService;

        public JwtServiceTests()
        {
            var configData = new Dictionary<string, string?>
            {
                { "JwtSettings:SecretKey", "TestSuperSecretKeyForTerraCorrientes202612345!" },
                { "JwtSettings:Issuer", "TestIssuer" },
                { "JwtSettings:Audience", "TestAudience" },
                { "JwtSettings:DurationInMinutes", "60" },
            };

            var configuration = new ConfigurationBuilder()
                .AddInMemoryCollection(configData)
                .Build();

            _jwtService = new JwtService(configuration);
        }

        [Fact]
        public void GenerateToken_ValidUser_ReturnsValidJwt()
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
            Assert.Contains(
                jwtToken.Claims,
                c => c.Type == "email" && c.Value == "productor@corrientes.com"
            );
            Assert.Contains(
                jwtToken.Claims,
                c => c.Type == "producer_type" && c.Value == "Agropecuario"
            );
        }
    }
}
