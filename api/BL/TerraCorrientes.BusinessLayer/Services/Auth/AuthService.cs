using Microsoft.AspNetCore.Identity;
using TerraCorrientes.BusinessLayer.DTOs.Auth;
using TerraCorrientes.BusinessLayer.Services.Interfaces;
using TerraCorrientes.DataAccessLayer.Models;

namespace TerraCorrientes.BusinessLayer.Services.Auth
{
    public class AuthService : IAuthService
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly IJwtService _jwtService;

        public AuthService(UserManager<ApplicationUser> userManager, IJwtService jwtService)
        {
            _userManager = userManager;
            _jwtService = jwtService;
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
                PhoneNumberCustom = dto.PhoneNumber,
                CreatedAt = DateTime.UtcNow,
            };

            var result = await _userManager.CreateAsync(user, dto.Password);
            if (!result.Succeeded)
            {
                var errors = string.Join(", ", result.Errors.Select(e => e.Description));
                throw new InvalidOperationException($"Error al crear usuario: {errors}");
            }

            var token = _jwtService.GenerateToken(user, out var expiration);

            return new AuthResponseDto
            {
                Token = token,
                Expiration = expiration,
                User = MapToUserDto(user),
            };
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

            var token = _jwtService.GenerateToken(user, out var expiration);

            return new AuthResponseDto
            {
                Token = token,
                Expiration = expiration,
                User = MapToUserDto(user),
            };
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

        private static UserDto MapToUserDto(ApplicationUser user)
        {
            return new UserDto
            {
                Id = user.Id,
                Email = user.Email ?? string.Empty,
                FullName = user.FullName,
                ProducerType = user.ProducerType,
                PhoneNumber = user.PhoneNumberCustom,
                CreatedAt = user.CreatedAt,
            };
        }
    }
}
