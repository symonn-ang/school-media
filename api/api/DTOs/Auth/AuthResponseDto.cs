using api.DTOs.Users;

namespace api.DTOs.Auth
{
    public class AuthResponseDto
    {
        public string Token { get; set; } = "";

        public DateTime ExpiresAtUtc { get; set; }

        public UserResponseDto User { get; set; } = null!;
    }
}
