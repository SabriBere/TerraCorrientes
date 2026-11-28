using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using TerraCorrientes.BusinessLayer.DTOs.Auth;
using TerraCorrientes.BusinessLayer.Options;
using TerraCorrientes.BusinessLayer.Services.Auth;
using TerraCorrientes.BusinessLayer.Services.Interfaces;
using TerraCorrientes.DataAccessLayer.Data;
using TerraCorrientes.DataAccessLayer.Models;

namespace TerraCorrientes.UnitTests.Services;

public class AuthServiceTests
{
    private static IAuthService CreateAuthService()
    {
        var services = new ServiceCollection();
        services.AddLogging();
        services.AddDbContext<TerraCorrientesDbContext>(options =>
            options.UseInMemoryDatabase(Guid.NewGuid().ToString())
        );

        services
            .AddIdentityCore<ApplicationUser>(options =>
            {
                options.Password.RequireDigit = true;
                options.Password.RequireLowercase = true;
                options.Password.RequireUppercase = true;
                options.Password.RequireNonAlphanumeric = false;
                options.Password.RequiredLength = 8;
                options.User.RequireUniqueEmail = true;
            })
            .AddEntityFrameworkStores<TerraCorrientesDbContext>();

        services.Configure<JwtSettings>(options =>
        {
            options.SecretKey = "TestSuperSecretKeyForTerraCorrientes202612345!";
            options.Issuer = "TestIssuer";
            options.Audience = "TestAudience";
            options.AccessTokenDurationInMinutes = 60;
        });

        services.AddScoped<IJwtService, JwtService>();
        services.AddScoped<IAuthService, AuthService>();

        var provider = services.BuildServiceProvider();
        return provider.GetRequiredService<IAuthService>();
    }

    [Fact]
    public async Task Register_ValidUser_PersistsPhoneAndReturnsAuthResponse()
    {
        var authService = CreateAuthService();

        var response = await authService.RegisterAsync(
            new RegisterDto
            {
                FullName = "Carlos Correntino",
                Email = "carlos@campo.com",
                Password = "Password123",
                ProducerType = "Agropecuario",
                PhoneNumber = "+54 379 4001122",
            }
        );

        Assert.False(string.IsNullOrWhiteSpace(response.Token));
        Assert.Equal("carlos@campo.com", response.User.Email);
        Assert.Equal("+54 379 4001122", response.User.PhoneNumber);

        var profile = await authService.GetUserProfileAsync(response.User.Id);
        Assert.Equal("Carlos Correntino", profile.FullName);
        Assert.Equal("+54 379 4001122", profile.PhoneNumber);
    }

    [Fact]
    public async Task Register_DuplicateEmail_ThrowsInvalidOperationException()
    {
        var authService = CreateAuthService();
        var dto = new RegisterDto
        {
            FullName = "Usuario Uno",
            Email = "duplicado@campo.com",
            Password = "Password123",
        };

        await authService.RegisterAsync(dto);

        await Assert.ThrowsAsync<InvalidOperationException>(() => authService.RegisterAsync(dto));
    }

    [Fact]
    public async Task Login_ValidAndInvalidCredentials_BehavesCorrectly()
    {
        var authService = CreateAuthService();
        await authService.RegisterAsync(
            new RegisterDto
            {
                FullName = "Productor Login",
                Email = "login@campo.com",
                Password = "Password123",
            }
        );

        var ok = await authService.LoginAsync(
            new LoginDto { Email = "login@campo.com", Password = "Password123" }
        );
        Assert.False(string.IsNullOrWhiteSpace(ok.Token));

        await Assert.ThrowsAsync<UnauthorizedAccessException>(() =>
            authService.LoginAsync(
                new LoginDto { Email = "login@campo.com", Password = "WrongPassword1" }
            )
        );
    }
}
