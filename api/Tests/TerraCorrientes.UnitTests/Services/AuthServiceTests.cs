using System.Security.Cryptography;
using System.Text;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using TerraCorrientes.BusinessLayer.DTOs.Auth;
using TerraCorrientes.BusinessLayer.Exceptions;
using TerraCorrientes.BusinessLayer.Options;
using TerraCorrientes.BusinessLayer.Services.Auth;
using TerraCorrientes.BusinessLayer.Services.Interfaces;
using TerraCorrientes.DataAccessLayer.Data;
using TerraCorrientes.DataAccessLayer.Models;

namespace TerraCorrientes.UnitTests.Services;

public class AuthServiceTests
{
    private static ServiceProvider CreateProvider()
    {
        var services = new ServiceCollection();
        var databaseName = Guid.NewGuid().ToString();
        services.AddLogging();
        services.AddDbContext<TerraCorrientesDbContext>(options =>
            options.UseInMemoryDatabase(databaseName)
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
            options.RefreshTokenReuseGracePeriodInSeconds = 10;
        });

        services.AddScoped<IJwtService, JwtService>();
        services.AddScoped<IAuthService, AuthService>();

        return services.BuildServiceProvider();
    }

    private static IAuthService CreateAuthService() =>
        CreateProvider().GetRequiredService<IAuthService>();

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

        Assert.False(string.IsNullOrWhiteSpace(response.AccessToken));
        Assert.False(string.IsNullOrWhiteSpace(response.RefreshToken));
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
        Assert.False(string.IsNullOrWhiteSpace(ok.AccessToken));
        Assert.False(string.IsNullOrWhiteSpace(ok.RefreshToken));

        await Assert.ThrowsAsync<UnauthorizedAccessException>(() =>
            authService.LoginAsync(
                new LoginDto { Email = "login@campo.com", Password = "WrongPassword1" }
            )
        );
    }

    [Fact]
    public async Task Register_StoresOnlyRefreshTokenHash()
    {
        await using var provider = CreateProvider();
        var authService = provider.GetRequiredService<IAuthService>();

        var response = await authService.RegisterAsync(
            new RegisterDto
            {
                FullName = "Usuario Refresh",
                Email = "refresh@campo.com",
                Password = "Password123",
            }
        );

        var dbContext = provider.GetRequiredService<TerraCorrientesDbContext>();
        var storedToken = await dbContext.RefreshTokens.SingleAsync();
        var expectedHash = Convert.ToHexString(
            SHA256.HashData(Encoding.UTF8.GetBytes(response.RefreshToken))
        );

        Assert.NotEqual(response.RefreshToken, storedToken.TokenHash);
        Assert.Equal(expectedHash, storedToken.TokenHash);
        Assert.Equal(64, storedToken.TokenHash.Length);
        Assert.Equal(response.RefreshTokenExpiration, storedToken.ExpiresAt);
        Assert.NotEqual(Guid.Empty, storedToken.TokenFamilyId);
        Assert.Equal(DateTimeKind.Utc, storedToken.CreatedAt.Kind);
    }

    [Fact]
    public async Task Login_CreatesIndependentDeviceSession()
    {
        await using var provider = CreateProvider();
        var authService = provider.GetRequiredService<IAuthService>();
        var register = await authService.RegisterAsync(
            new RegisterDto
            {
                FullName = "Usuario Dispositivos",
                Email = "devices@campo.com",
                Password = "Password123",
            }
        );

        var login = await authService.LoginAsync(
            new LoginDto { Email = "devices@campo.com", Password = "Password123" }
        );
        var dbContext = provider.GetRequiredService<TerraCorrientesDbContext>();
        var sessions = await dbContext.RefreshTokens.ToListAsync();

        Assert.NotEqual(register.RefreshToken, login.RefreshToken);
        Assert.Equal(2, sessions.Count);
        Assert.Equal(2, sessions.Select(token => token.TokenFamilyId).Distinct().Count());
    }

    [Fact]
    public async Task Refresh_ValidToken_RotatesTokenWithinSameFamily()
    {
        await using var provider = CreateProvider();
        var authService = provider.GetRequiredService<IAuthService>();
        var registered = await authService.RegisterAsync(
            new RegisterDto
            {
                FullName = "Usuario Renovación",
                Email = "renew@campo.com",
                Password = "Password123",
            }
        );

        var refreshed = await authService.RefreshAsync(
            new RefreshRequestDto { RefreshToken = registered.RefreshToken }
        );

        Assert.NotEqual(registered.AccessToken, refreshed.AccessToken);
        Assert.NotEqual(registered.RefreshToken, refreshed.RefreshToken);

        var dbContext = provider.GetRequiredService<TerraCorrientesDbContext>();
        var tokens = await dbContext.RefreshTokens.ToListAsync();
        var originalToken = Assert.Single(tokens, token => token.RevokedAt.HasValue);
        var replacementToken = Assert.Single(tokens, token => !token.RevokedAt.HasValue);

        Assert.NotNull(originalToken.LastUsedAt);
        Assert.Equal(replacementToken.Id, originalToken.ReplacedByTokenId);
        Assert.Equal(originalToken.TokenFamilyId, replacementToken.TokenFamilyId);
        Assert.Equal(originalToken.AbsoluteExpiresAt, replacementToken.AbsoluteExpiresAt);
        Assert.Equal(refreshed.RefreshTokenExpiration, replacementToken.ExpiresAt);
    }

    [Fact]
    public async Task Refresh_ReusedRotatedToken_RevokesEntireTokenFamily()
    {
        await using var provider = CreateProvider();
        var authService = provider.GetRequiredService<IAuthService>();
        var registered = await authService.RegisterAsync(
            new RegisterDto
            {
                FullName = "Usuario Reutilización",
                Email = "reuse@campo.com",
                Password = "Password123",
            }
        );

        var refreshed = await authService.RefreshAsync(
            new RefreshRequestDto { RefreshToken = registered.RefreshToken }
        );

        var dbContext = provider.GetRequiredService<TerraCorrientesDbContext>();
        var originalToken = await dbContext.RefreshTokens.SingleAsync(token =>
            token.ReplacedByTokenId.HasValue
        );
        originalToken.LastUsedAt = DateTime.UtcNow.AddMinutes(-1);
        await dbContext.SaveChangesAsync();

        await Assert.ThrowsAsync<UnauthorizedAccessException>(() =>
            authService.RefreshAsync(
                new RefreshRequestDto { RefreshToken = registered.RefreshToken }
            )
        );

        var familyTokens = await dbContext.RefreshTokens.ToListAsync();

        Assert.Equal(2, familyTokens.Count);
        Assert.All(familyTokens, token => Assert.NotNull(token.RevokedAt));
        await Assert.ThrowsAsync<UnauthorizedAccessException>(() =>
            authService.RefreshAsync(
                new RefreshRequestDto { RefreshToken = refreshed.RefreshToken }
            )
        );
    }

    [Fact]
    public async Task Refresh_ReusedRotatedToken_DoesNotRevokeAnotherTokenFamily()
    {
        await using var provider = CreateProvider();
        var authService = provider.GetRequiredService<IAuthService>();
        var firstSession = await authService.RegisterAsync(
            new RegisterDto
            {
                FullName = "Usuario Multidispositivo",
                Email = "multidevice@campo.com",
                Password = "Password123",
            }
        );
        var secondSession = await authService.LoginAsync(
            new LoginDto { Email = "multidevice@campo.com", Password = "Password123" }
        );

        await authService.RefreshAsync(
            new RefreshRequestDto { RefreshToken = firstSession.RefreshToken }
        );

        var dbContext = provider.GetRequiredService<TerraCorrientesDbContext>();
        var firstFamilyOriginalToken = await dbContext.RefreshTokens.SingleAsync(token =>
            token.ReplacedByTokenId.HasValue
            && token.TokenHash
                == Convert.ToHexString(
                    SHA256.HashData(Encoding.UTF8.GetBytes(firstSession.RefreshToken))
                )
        );
        firstFamilyOriginalToken.LastUsedAt = DateTime.UtcNow.AddMinutes(-1);
        await dbContext.SaveChangesAsync();

        await Assert.ThrowsAsync<UnauthorizedAccessException>(() =>
            authService.RefreshAsync(
                new RefreshRequestDto { RefreshToken = firstSession.RefreshToken }
            )
        );

        var refreshedSecondSession = await authService.RefreshAsync(
            new RefreshRequestDto { RefreshToken = secondSession.RefreshToken }
        );

        Assert.False(string.IsNullOrWhiteSpace(refreshedSecondSession.RefreshToken));
    }

    [Fact]
    public async Task Refresh_RecentlyRotatedToken_ReturnsConcurrencyConflictWithoutRevokingFamily()
    {
        await using var provider = CreateProvider();
        var authService = provider.GetRequiredService<IAuthService>();
        var registered = await authService.RegisterAsync(
            new RegisterDto
            {
                FullName = "Usuario Concurrente",
                Email = "concurrent@campo.com",
                Password = "Password123",
            }
        );
        var refreshed = await authService.RefreshAsync(
            new RefreshRequestDto { RefreshToken = registered.RefreshToken }
        );

        await Assert.ThrowsAsync<RefreshTokenConcurrencyException>(() =>
            authService.RefreshAsync(
                new RefreshRequestDto { RefreshToken = registered.RefreshToken }
            )
        );

        var nextRotation = await authService.RefreshAsync(
            new RefreshRequestDto { RefreshToken = refreshed.RefreshToken }
        );

        Assert.NotEqual(refreshed.RefreshToken, nextRotation.RefreshToken);
    }

    [Fact]
    public async Task Refresh_ConcurrentRequests_AllowOnlyOneRotation()
    {
        await using var provider = CreateProvider();
        string refreshToken;

        using (var setupScope = provider.CreateScope())
        {
            var registered = await setupScope
                .ServiceProvider.GetRequiredService<IAuthService>()
                .RegisterAsync(
                    new RegisterDto
                    {
                        FullName = "Usuario Paralelo",
                        Email = "parallel@campo.com",
                        Password = "Password123",
                    }
                );
            refreshToken = registered.RefreshToken;
        }

        async Task<Exception?> RotateAsync()
        {
            using var scope = provider.CreateScope();

            try
            {
                await scope
                    .ServiceProvider.GetRequiredService<IAuthService>()
                    .RefreshAsync(new RefreshRequestDto { RefreshToken = refreshToken });
                return null;
            }
            catch (Exception exception)
            {
                return exception;
            }
        }

        var results = await Task.WhenAll(RotateAsync(), RotateAsync());

        Assert.Single(results, result => result == null);
        Assert.Single(results, result => result is RefreshTokenConcurrencyException);
    }

    [Fact]
    public async Task Logout_RevokesOnlyProvidedSession()
    {
        await using var provider = CreateProvider();
        var authService = provider.GetRequiredService<IAuthService>();
        var firstSession = await authService.RegisterAsync(
            new RegisterDto
            {
                FullName = "Usuario Logout",
                Email = "logout@campo.com",
                Password = "Password123",
            }
        );
        var secondSession = await authService.LoginAsync(
            new LoginDto { Email = "logout@campo.com", Password = "Password123" }
        );

        await authService.LogoutAsync(
            new RefreshRequestDto { RefreshToken = firstSession.RefreshToken }
        );

        await Assert.ThrowsAsync<UnauthorizedAccessException>(() =>
            authService.RefreshAsync(
                new RefreshRequestDto { RefreshToken = firstSession.RefreshToken }
            )
        );
        var refreshedSecondSession = await authService.RefreshAsync(
            new RefreshRequestDto { RefreshToken = secondSession.RefreshToken }
        );
        Assert.False(string.IsNullOrWhiteSpace(refreshedSecondSession.RefreshToken));
    }

    [Fact]
    public async Task Refresh_UnknownToken_ThrowsUnauthorizedAccessException()
    {
        await using var provider = CreateProvider();
        var authService = provider.GetRequiredService<IAuthService>();

        await Assert.ThrowsAsync<UnauthorizedAccessException>(() =>
            authService.RefreshAsync(new RefreshRequestDto { RefreshToken = "unknown-token" })
        );
    }

    [Fact]
    public async Task Refresh_ExpiredToken_ThrowsUnauthorizedAccessException()
    {
        await using var provider = CreateProvider();
        var authService = provider.GetRequiredService<IAuthService>();
        var registered = await authService.RegisterAsync(
            new RegisterDto
            {
                FullName = "Usuario Expirado",
                Email = "expired@campo.com",
                Password = "Password123",
            }
        );
        var dbContext = provider.GetRequiredService<TerraCorrientesDbContext>();
        var storedToken = await dbContext.RefreshTokens.SingleAsync();
        storedToken.ExpiresAt = DateTime.UtcNow.AddMinutes(-1);
        await dbContext.SaveChangesAsync();

        await Assert.ThrowsAsync<UnauthorizedAccessException>(() =>
            authService.RefreshAsync(
                new RefreshRequestDto { RefreshToken = registered.RefreshToken }
            )
        );
    }

    [Fact]
    public async Task Refresh_RevokedToken_ThrowsUnauthorizedAccessException()
    {
        await using var provider = CreateProvider();
        var authService = provider.GetRequiredService<IAuthService>();
        var registered = await authService.RegisterAsync(
            new RegisterDto
            {
                FullName = "Usuario Revocado",
                Email = "revoked@campo.com",
                Password = "Password123",
            }
        );
        var dbContext = provider.GetRequiredService<TerraCorrientesDbContext>();
        var storedToken = await dbContext.RefreshTokens.SingleAsync();
        storedToken.RevokedAt = DateTime.UtcNow;
        await dbContext.SaveChangesAsync();

        await Assert.ThrowsAsync<UnauthorizedAccessException>(() =>
            authService.RefreshAsync(
                new RefreshRequestDto { RefreshToken = registered.RefreshToken }
            )
        );
    }
}
