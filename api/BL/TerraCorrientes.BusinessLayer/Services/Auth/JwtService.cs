using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using TerraCorrientes.BusinessLayer.Services.Interfaces;
using TerraCorrientes.DataAccessLayer.Models;

namespace TerraCorrientes.BusinessLayer.Services.Auth
{
    public class JwtService : IJwtService
    {
        private readonly IConfiguration _configuration;

        public JwtService(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        public string GenerateToken(ApplicationUser user, out DateTime expiration)
        {
            var secretKey =
                _configuration["JwtSettings:SecretKey"]
                ?? "TerraCorrientesSuperSecretKey2026AgroIntelligenceSystemCorrientes!";
            var issuer = _configuration["JwtSettings:Issuer"] ?? "TerraCorrientesApi";
            var audience = _configuration["JwtSettings:Audience"] ?? "TerraCorrientesClient";
            var durationMinutes = int.TryParse(
                _configuration["JwtSettings:DurationInMinutes"],
                out var minutes
            )
                ? minutes
                : 1440;

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            expiration = DateTime.UtcNow.AddMinutes(durationMinutes);

            var claims = new List<Claim>
            {
                new Claim(JwtRegisteredClaimNames.Sub, user.Id),
                new Claim(JwtRegisteredClaimNames.Email, user.Email ?? string.Empty),
                new Claim(ClaimTypes.NameIdentifier, user.Id),
                new Claim(ClaimTypes.Name, user.FullName),
                new Claim("producer_type", user.ProducerType ?? "Agropecuario"),
                new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
            };

            var token = new JwtSecurityToken(
                issuer: issuer,
                audience: audience,
                claims: claims,
                expires: expiration,
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}
