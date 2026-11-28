using System.Security.Cryptography;
using System.Text;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using TerraCorrientes.BusinessLayer.DTOs.Auth;
using TerraCorrientes.BusinessLayer.Exceptions;
using TerraCorrientes.BusinessLayer.Options;
using TerraCorrientes.BusinessLayer.Services.Interfaces;
using TerraCorrientes.DataAccessLayer.Data;
using TerraCorrientes.DataAccessLayer.Models;

namespace TerraCorrientes.BusinessLayer.Services.Auth;

public class AuthService : IAuthService
{
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly IJwtService _jwtService;
    private readonly TerraCorrientesDbContext _dbContext;
    private readonly JwtSettings _settings;

    public AuthService(
        UserManager<ApplicationUser> userManager,
        IJwtService jwtService,
        TerraCorrientesDbContext dbContext,
        IOptions<JwtSettings> options
    )
    {
        _userManager = userManager;
        _jwtService = jwtService;
        _dbContext = dbContext;
        _settings = options.Value;
    }

    public async Task<AuthResponseDto> RegisterAsync(RegisterDto dto)
    {
        var existingUser = await _userManager.FindByEmailAsync(dto.Email);
        if (existingUser != null)
        {
            throw new InvalidOperationException(
                "Ya existe una cuenta registrada con este correo electrónico."
            );
        }

        var user = new ApplicationUser
        {
            UserName = dto.Email,
            Email = dto.Email,
            FullName = dto.FullName,
            ProducerType = dto.ProducerType ?? "Agropecuario",
            PhoneNumber = dto.PhoneNumber,
            CreatedAt = DateTime.UtcNow,
        };

        var result = await _userManager.CreateAsync(user, dto.Password);
        if (!result.Succeeded)
        {
            var errors = string.Join(", ", result.Errors.Select(e => e.Description));
            throw new InvalidOperationException($"Error al crear usuario: {errors}");
        }

        return await CreateSessionAsync(user);
    }

    public async Task<AuthResponseDto> LoginAsync(LoginDto dto)
    {
        var user = await _userManager.FindByEmailAsync(dto.Email);
        if (user == null)
        {
            throw new UnauthorizedAccessException("Credenciales inválidas.");
        }

        var isPasswordValid = await _userManager.CheckPasswordAsync(user, dto.Password);
        if (!isPasswordValid)
        {
            throw new UnauthorizedAccessException("Credenciales inválidas.");
        }

        return await CreateSessionAsync(user);
    }

    public async Task<AuthResponseDto> RefreshAsync(RefreshRequestDto dto)
    {
        var now = DateTime.UtcNow;
        var tokenHash = HashToken(dto.RefreshToken);
        await using var transaction = await BeginTransactionIfSupportedAsync();
        var storedToken = await _dbContext
            .RefreshTokens.Include(token => token.User)
            .SingleOrDefaultAsync(token => token.TokenHash == tokenHash);

        if (storedToken == null)
        {
            throw new UnauthorizedAccessException("El refresh token no es válido.");
        }

        if (storedToken.RevokedAt.HasValue)
        {
            var isConcurrentRotation =
                storedToken.ReplacedByTokenId.HasValue
                && storedToken.LastUsedAt.HasValue
                && now - storedToken.LastUsedAt.Value
                    <= TimeSpan.FromSeconds(GetReuseGracePeriodSeconds());

            if (isConcurrentRotation)
            {
                throw new RefreshTokenConcurrencyException();
            }

            await RevokeTokenFamilyAsync(storedToken.TokenFamilyId, now);
            await _dbContext.SaveChangesAsync();
            await CommitIfPresentAsync(transaction);

            throw new UnauthorizedAccessException(
                "Se detectó la reutilización de un refresh token. La sesión fue revocada."
            );
        }

        if (storedToken.ExpiresAt <= now || storedToken.AbsoluteExpiresAt <= now)
        {
            RevokeToken(storedToken, now);
            await _dbContext.SaveChangesAsync();
            await CommitIfPresentAsync(transaction);
            throw new UnauthorizedAccessException("El refresh token expiró.");
        }

        var rawReplacementToken = GenerateOpaqueToken();
        var replacementToken = CreateRefreshToken(
            storedToken.UserId,
            rawReplacementToken,
            now,
            storedToken.TokenFamilyId,
            storedToken.AbsoluteExpiresAt
        );

        RevokeToken(storedToken, now);
        storedToken.ReplacedByTokenId = replacementToken.Id;
        _dbContext.RefreshTokens.Add(replacementToken);

        try
        {
            await _dbContext.SaveChangesAsync();
            await CommitIfPresentAsync(transaction);
        }
        catch (DbUpdateConcurrencyException)
        {
            if (transaction != null)
            {
                await transaction.RollbackAsync();
            }

            throw new RefreshTokenConcurrencyException();
        }

        return BuildAuthResponse(storedToken.User, rawReplacementToken, replacementToken.ExpiresAt);
    }

    public async Task LogoutAsync(RefreshRequestDto dto)
    {
        var storedToken = await _dbContext.RefreshTokens.SingleOrDefaultAsync(token =>
            token.TokenHash == HashToken(dto.RefreshToken)
        );

        if (storedToken == null || storedToken.RevokedAt.HasValue)
        {
            return;
        }

        RevokeToken(storedToken, DateTime.UtcNow);
        await _dbContext.SaveChangesAsync();
    }

    public async Task<UserDto> GetUserProfileAsync(string userId)
    {
        var user = await _userManager.FindByIdAsync(userId);
        if (user == null)
        {
            throw new KeyNotFoundException("Usuario no encontrado.");
        }

        return MapToUserDto(user);
    }

    private async Task<AuthResponseDto> CreateSessionAsync(ApplicationUser user)
    {
        var now = DateTime.UtcNow;
        var rawRefreshToken = GenerateOpaqueToken();
        var absoluteExpiration = now.AddMinutes(GetAbsoluteSessionDuration());
        var refreshToken = CreateRefreshToken(
            user.Id,
            rawRefreshToken,
            now,
            Guid.NewGuid(),
            absoluteExpiration
        );

        _dbContext.RefreshTokens.Add(refreshToken);
        await _dbContext.SaveChangesAsync();

        return BuildAuthResponse(user, rawRefreshToken, refreshToken.ExpiresAt);
    }

    private RefreshToken CreateRefreshToken(
        string userId,
        string rawToken,
        DateTime createdAt,
        Guid tokenFamilyId,
        DateTime absoluteExpiration
    )
    {
        var rollingExpiration = createdAt.AddMinutes(GetRefreshTokenDuration());
        var refreshExpiration =
            rollingExpiration < absoluteExpiration ? rollingExpiration : absoluteExpiration;

        return new RefreshToken
        {
            UserId = userId,
            TokenHash = HashToken(rawToken),
            CreatedAt = createdAt,
            ExpiresAt = refreshExpiration,
            AbsoluteExpiresAt = absoluteExpiration,
            TokenFamilyId = tokenFamilyId,
        };
    }

    private int GetRefreshTokenDuration() =>
        _settings.RefreshTokenDurationInMinutes > 0
            ? _settings.RefreshTokenDurationInMinutes
            : 7 * 24 * 60;

    private int GetAbsoluteSessionDuration() =>
        _settings.AbsoluteSessionDurationInMinutes > 0
            ? _settings.AbsoluteSessionDurationInMinutes
            : 30 * 24 * 60;

    private int GetReuseGracePeriodSeconds() =>
        _settings.RefreshTokenReuseGracePeriodInSeconds >= 0
            ? _settings.RefreshTokenReuseGracePeriodInSeconds
            : 10;

    private async Task RevokeTokenFamilyAsync(Guid tokenFamilyId, DateTime revokedAt)
    {
        var activeTokens = await _dbContext
            .RefreshTokens.Where(token =>
                token.TokenFamilyId == tokenFamilyId && !token.RevokedAt.HasValue
            )
            .ToListAsync();

        foreach (var token in activeTokens)
        {
            RevokeToken(token, revokedAt);
        }
    }

    private static void RevokeToken(RefreshToken token, DateTime revokedAt)
    {
        token.RevokedAt = revokedAt;
        token.LastUsedAt = revokedAt;
        token.ConcurrencyStamp = Guid.NewGuid();
    }

    private async Task<IDbContextTransaction?> BeginTransactionIfSupportedAsync() =>
        _dbContext.Database.IsRelational()
            ? await _dbContext.Database.BeginTransactionAsync()
            : null;

    private static Task CommitIfPresentAsync(IDbContextTransaction? transaction) =>
        transaction?.CommitAsync() ?? Task.CompletedTask;

    private AuthResponseDto BuildAuthResponse(
        ApplicationUser user,
        string refreshToken,
        DateTime refreshExpiration
    )
    {
        var accessToken = _jwtService.GenerateAccessToken(user, out var accessExpiration);

        return new AuthResponseDto
        {
            AccessToken = accessToken,
            AccessTokenExpiration = accessExpiration,
            RefreshToken = refreshToken,
            RefreshTokenExpiration = refreshExpiration,
            User = MapToUserDto(user),
        };
    }

    private static string GenerateOpaqueToken() =>
        Base64UrlEncoder.Encode(RandomNumberGenerator.GetBytes(64));

    private static string HashToken(string token) =>
        Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(token)));

    private static UserDto MapToUserDto(ApplicationUser user)
    {
        return new UserDto
        {
            Id = user.Id,
            Email = user.Email ?? string.Empty,
            FullName = user.FullName,
            ProducerType = user.ProducerType,
            PhoneNumber = user.PhoneNumber,
            CreatedAt = user.CreatedAt,
        };
    }
}
