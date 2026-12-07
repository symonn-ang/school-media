using api.Data;
using api.DTOs.Auth;
using api.DTOs.Users;
using api.Models;
using api.Services;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;

namespace api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class UsersController : ControllerBase
    {
        private readonly SocContext _context;
        private readonly IPasswordHasher<User> _passwordHasher;
        private readonly ITokenService _tokenService;
        private readonly IConfiguration _configuration;

        public UsersController(
            SocContext context,
            IPasswordHasher<User> passwordHasher,
            ITokenService tokenService,
            IConfiguration configuration)
        {
            _context = context;
            _passwordHasher = passwordHasher;
            _tokenService = tokenService;
            _configuration = configuration;
        }

        [Authorize]
        [HttpGet("Me")]
        public async Task<ActionResult<UserResponseDto>> GetMyProfile()
        {
            // Retrieve the logged-in user's ID from their JWT
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdClaim, out int userId))
            {
                return Unauthorized();
            }

            var user = await _context.Users
                .Include(u => u.Role)
                .FirstOrDefaultAsync(u => u.UserID == userId);

            if (user == null)
            {
                return NotFound("User not found.");
            }

            var response = new UserResponseDto
            {
                UserID = user.UserID,
                Email = user.Email,
                FirstName = user.FirstName,
                LastName = user.LastName,
                Bio = user.Bio,
                ProfilePicture = user.ProfilePicture,
                PreferredProgramID = user.PreferredProgramID,
                RoleName = user.Role.RoleName,
                AccountStatus = user.AccountStatus
            };

            return Ok(response);
        }

        [HttpPost("Register")]
        public async Task<ActionResult<UserResponseDto>> Register(
            [FromBody] RegisterUserDto registerDto)
        {
            // Normalize email
            var email = registerDto.Email.Trim().ToLowerInvariant();

            // Validate institutional email domain
            var allowedDomain = _configuration["Auth:AllowedEmailDomain"];

            if (string.IsNullOrWhiteSpace(allowedDomain))
            {
                throw new InvalidOperationException(
                    "Allowed email domain is not configured.");
            }

            if (!email.EndsWith(
                "@" + allowedDomain,
                StringComparison.OrdinalIgnoreCase))
            {
                return BadRequest("Please use your HCDC institutional email.");
            }

            // Check if email is already registered
            bool emailExists = await _context.Users
                .AnyAsync(u => u.Email == email);

            if (emailExists)
            {
                return Conflict("This email is already registered.");
            }

            // Only allow Student and Teacher registration
            var roleName = registerDto.RoleName.Trim();

            if (roleName.Equals("Student", StringComparison.OrdinalIgnoreCase))
            {
                roleName = "Student";
            }
            else if (roleName.Equals("Teacher", StringComparison.OrdinalIgnoreCase))
            {
                roleName = "Teacher";
            }
            else
            {
                return BadRequest("Only Student and Teacher registration is allowed.");
            }

            var role = await _context.Roles
                .FirstOrDefaultAsync(r => r.RoleName == roleName);

            if (role == null)
            {
                throw new InvalidOperationException(
                    $"The {roleName} role has not been configured.");
            }

            var user = new User
            {
                Email = email,
                FirstName = registerDto.FirstName.Trim(),
                LastName = registerDto.LastName.Trim(),
                RoleID = role.RoleID,
                AccountStatus = "Pending"
            };

            user.PasswordHash = _passwordHasher.HashPassword(
                user,
                registerDto.Password
            );

            _context.Users.Add(user);

            await _context.SaveChangesAsync();

            // Prepare safe response
            var response = new UserResponseDto
            {
                UserID = user.UserID,
                Email = user.Email,
                FirstName = user.FirstName,
                LastName = user.LastName,
                Bio = user.Bio,
                ProfilePicture = user.ProfilePicture,
                PreferredProgramID = user.PreferredProgramID,
                RoleName = role.RoleName,
                AccountStatus = user.AccountStatus
            };

            return StatusCode(StatusCodes.Status201Created, response);
        }

        [HttpPost("Login")]
        public async Task<ActionResult<AuthResponseDto>> Login(
            [FromBody] LoginDto loginDto)
        {
            var email = loginDto.Email.Trim().ToLowerInvariant();

            var user = await _context.Users
                .Include(u => u.Role)
                .FirstOrDefaultAsync(u => u.Email == email);

            // Use the same response for unknown email and wrong password
            if (user == null)
            {
                return Unauthorized("Invalid email or password.");
            }

            var passwordResult = _passwordHasher.VerifyHashedPassword(
                user,
                user.PasswordHash,
                loginDto.Password
            );

            if (passwordResult == PasswordVerificationResult.Failed)
            {
                return Unauthorized("Invalid email or password.");
            }

            if (user.AccountStatus != "Approved")
            {
                return StatusCode(
                    StatusCodes.Status403Forbidden,
                    $"Your account cannot log in because its status is {user.AccountStatus}."
                );
            }

            var token = _tokenService.GenerateToken(user);

            var expirationMinutes = int.TryParse(
                _configuration["Jwt:ExpirationMinutes"],
                out var minutes
            ) ? minutes : 60;

            var expiresAtUtc = DateTime.UtcNow.AddMinutes(expirationMinutes);

            // Prepare safe user response
            var userResponse = new UserResponseDto
            {
                UserID = user.UserID,
                Email = user.Email,
                FirstName = user.FirstName,
                LastName = user.LastName,
                Bio = user.Bio,
                ProfilePicture = user.ProfilePicture,
                PreferredProgramID = user.PreferredProgramID,
                RoleName = user.Role.RoleName,
                AccountStatus = user.AccountStatus
            };

            var response = new AuthResponseDto
            {
                Token = token,
                ExpiresAtUtc = expiresAtUtc,
                User = userResponse
            };

            return Ok(response);
        }

        [Authorize]
        [HttpPut("Me")]
        public async Task<IActionResult> UpdateMyProfile(
            [FromBody] ProfileUpdateDto updateDto)
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdClaim, out int userId))
            {
                return Unauthorized();
            }

            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.UserID == userId);

            if (user == null)
            {
                return NotFound("User not found.");
            }

            // Validate preferred academic program
            if (updateDto.PreferredProgramID.HasValue)
            {
                bool programExists = await _context.AcademicPrograms
                    .AnyAsync(p => p.ProgramID == updateDto.PreferredProgramID.Value);

                if (!programExists)
                {
                    return BadRequest("The selected academic program does not exist.");
                }
            }

            // Update editable profile properties
            user.FirstName = updateDto.FirstName.Trim();
            user.LastName = updateDto.LastName.Trim();
            user.Bio = updateDto.Bio?.Trim();
            user.ProfilePicture = updateDto.ProfilePicture?.Trim();
            user.PreferredProgramID = updateDto.PreferredProgramID;

            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
