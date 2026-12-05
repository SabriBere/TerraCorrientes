using TerraCorrientes.BusinessLayer.DTOs.Auth;

namespace TerraCorrientes.BusinessLayer.Services.Interfaces
{
    public interface IAuthService
    {
        Task<AuthResponseDto> RegisterAsync(RegisterDto dto);
        Task<AuthResponseDto> LoginAsync(LoginDto dto);
        Task<AuthResponseDto> RefreshAsync(RefreshRequestDto dto);
        Task LogoutAsync(RefreshRequestDto dto);
        Task<UserDto> GetUserProfileAsync(string userId);
    }
}
