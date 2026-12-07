using api.Models;

namespace api.Services
{
    public interface ITokenService
    {
        string GenerateToken(User user);
    }
}
