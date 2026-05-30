using Microsoft.AspNetCore.Mvc;
using TaskManager.Services;
using TaskManager.Models;
using TaskManager.Models.DTOs;
using TaskManager.Data;

namespace TaskManager.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        // Controller code here
        private readonly TaskManagerDBContext _context;
        private readonly ITokenServices _tokenServices;

        public AuthController(ITokenServices tokenServices, TaskManagerDBContext context)
        {
            _tokenServices = tokenServices;
            _context = context;
        }

        [HttpPost("register")]
        public IActionResult Register([FromBody] RegisterUser registerUser)
        {
            // Registration logic here (e.g., save user to database)
            if(_context.Users.Any(u => u.Username == registerUser.Username || u.UserEmail == registerUser.UserEmail))
            {
                return BadRequest(new { Message = "Username already exists" });
            }
            var user = new User
            {
                Username = registerUser.Username,
                UserEmail = registerUser.UserEmail,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(registerUser.Password)
            };

            _context.Users.Add(user);
            _context.SaveChanges();


            // For demonstration, we'll just return a success message
            return Ok(new { Message = "User registered successfully" });
        }

        [HttpPost("login")]
        public IActionResult Login([FromBody] LoginRequest loginUser)
        {
            // Authentication logic here (e.g., verify user credentials)
            var user = _context.Users.SingleOrDefault(u => u.Username == loginUser.Username);
            if (user == null || !BCrypt.Net.BCrypt.Verify(loginUser.Password, user.PasswordHash))
            {
                return Unauthorized(new { Message = "Invalid username or password" });
            }
            user = new User
            {
                UserId = user.UserId,
                Username = user.Username,
                UserEmail = user.UserEmail,
                userRole = user.userRole
            };
            // Generate JWT token
            var token = _tokenServices.GenerateToken(user);
            // Return the token
            return Ok(new { Token = token });
        }

    }
}
