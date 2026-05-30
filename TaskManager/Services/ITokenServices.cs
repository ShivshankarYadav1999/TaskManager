using TaskManager.Models;

namespace TaskManager.Services
{
    public interface ITokenServices
    {
        string GenerateToken(User user);

    }
}
