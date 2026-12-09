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
using api.Services.Storage;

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
        private readonly BlobStorageService _blobStorageService;
        private readonly ILogger<UsersController> _logger;

        public UsersController(
            SocContext context,
            IPasswordHasher<User> passwordHasher,
            ITokenService tokenService,
            IConfiguration configuration,
            BlobStorageService blobStorageService,
            ILogger<UsersController> logger)
        {
            _context = context;
            _passwordHasher = passwordHasher;
            _tokenService = tokenService;
            _configuration = configuration;
            _blobStorageService = blobStorageService;
            _logger = logger;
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

        [Authorize]
        [HttpGet("{id:int}")]
        public async Task<ActionResult<PublicUserProfileDto>> GetUserProfile(
            [FromRoute] int id)
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdClaim, out int currentUserId))
            {
                return Unauthorized();
            }

            var profile = await _context.Users
                .Where(u =>
                    u.UserID == id &&
                    u.AccountStatus == "Approved")
                .Select(u => new PublicUserProfileDto
                {
                    UserID = u.UserID,
                    Email = u.Email,
                    FirstName = u.FirstName,
                    LastName = u.LastName,
                    Bio = u.Bio,
                    ProfilePicture = u.ProfilePicture,
                    RoleName = u.Role.RoleName,

                    PreferredProgramName = u.PreferredProgram != null
                        ? u.PreferredProgram.ProgramName
                        : null,

                    AccountStatus = u.AccountStatus,

                    FollowersCount = _context.Follows.Count(f =>
                        f.FollowingID == u.UserID &&
                        f.Follower.AccountStatus == "Approved"),

                    FollowingCount = _context.Follows.Count(f =>
                        f.FollowerID == u.UserID &&
                        f.Following.AccountStatus == "Approved"),

                    IsFollowing = _context.Follows.Any(f =>
                        f.FollowerID == currentUserId &&
                        f.FollowingID == u.UserID)
                })
                .FirstOrDefaultAsync();

            if (profile == null)
            {
                return NotFound("User not found.");
            }

            return Ok(profile);
        }


        [Authorize]
        [HttpGet("Search")]
        public async Task<ActionResult<List<UserSearchResponseDto>>> SearchUsers(
            [FromQuery] string? query)
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdClaim, out int currentUserId))
            {
                return Unauthorized();
            }

            if (string.IsNullOrWhiteSpace(query))
            {
                return Ok(new List<UserSearchResponseDto>());
            }

            query = query.Trim();

            var users = await _context.Users
                .Where(u =>
                    u.AccountStatus == "Approved" &&
                    u.UserID != currentUserId &&
                    (
                        u.FirstName.Contains(query) ||
                        u.LastName.Contains(query) ||
                        (u.FirstName + " " + u.LastName).Contains(query)
                    ))
                .OrderBy(u => u.FirstName)
                .ThenBy(u => u.LastName)
                .Take(20)
                .Select(u => new UserSearchResponseDto
                {
                    UserID = u.UserID,
                    Email = u.Email,
                    FirstName = u.FirstName,
                    LastName = u.LastName,
                    ProfilePicture = u.ProfilePicture,
                    RoleName = u.Role.RoleName,

                    IsFollowing = _context.Follows.Any(f =>
                        f.FollowerID == currentUserId &&
                        f.FollowingID == u.UserID)
                })
                .ToListAsync();

            return Ok(users);
        }

        [Authorize]
        [HttpGet("GetSuggestedUsers")]
        public async Task<ActionResult<List<UserSearchResponseDto>>> GetSuggestedUsers()
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdClaim, out int currentUserId))
            {
                return Unauthorized();
            }

            var currentUser = await _context.Users
                .FirstOrDefaultAsync(u => u.UserID == currentUserId);

            if (currentUser == null)
            {
                return NotFound("User not found.");
            }

            if (!currentUser.PreferredProgramID.HasValue)
            {
                return Ok(new List<UserSearchResponseDto>());
            }

            var suggestions = await _context.Users
                .Where(u =>
                    u.AccountStatus == "Approved" &&
                    u.UserID != currentUserId &&
                    u.PreferredProgramID == currentUser.PreferredProgramID &&
                    !_context.Follows.Any(f =>
                        f.FollowerID == currentUserId &&
                        f.FollowingID == u.UserID))
                .OrderBy(u => Guid.NewGuid())
                .Take(3)
                .Select(u => new UserSearchResponseDto
                {
                    UserID = u.UserID,
                    Email = u.Email,
                    FirstName = u.FirstName,
                    LastName = u.LastName,
                    ProfilePicture = u.ProfilePicture,
                    RoleName = u.Role.RoleName,
                    IsFollowing = false
                })
                .ToListAsync();

            return Ok(suggestions);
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


        [Authorize]
        [HttpPost("Me/ProfilePicture")]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> UploadProfilePicture(
            IFormFile file)
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdClaim, out int userId))
                return Unauthorized();

            if (file == null || file.Length == 0)
                return BadRequest("Please select an image.");

            if (file.Length > 5 * 1024 * 1024)
                return BadRequest("Image must not exceed 5 MB.");

            var allowedTypes = new[]
            {
                "image/jpeg",
                "image/png",
                "image/webp",
                "image/gif"
            };

            if (!allowedTypes.Contains(
                file.ContentType,
                StringComparer.OrdinalIgnoreCase))
            {
                return BadRequest("Unsupported image type.");
            }

            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.UserID == userId);

            if (user == null)
                return NotFound("User not found.");

            var oldProfilePicture = user.ProfilePicture;

            string newProfilePicture;

            await using (var stream = file.OpenReadStream())
            {
                newProfilePicture =
                    await _blobStorageService.UploadProfilePictureAsync(
                        stream,
                        file.ContentType
                    );
            }

            user.ProfilePicture = newProfilePicture;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch
            {
                await _blobStorageService.DeleteProfilePictureAsync(
                    newProfilePicture
                );

                throw;
            }

            if (!string.IsNullOrWhiteSpace(oldProfilePicture))
            {
                try
                {
                    await _blobStorageService.DeleteProfilePictureAsync(
                        oldProfilePicture
                    );
                }
                catch (Exception ex)
                {
                    _logger.LogWarning(
                        ex,
                        "Could not delete the previous profile picture for user {UserID}.",
                        userId
                    );
                }
            }

            return Ok(new
            {
                profilePicture = newProfilePicture
            });
        }



        [Authorize(Roles = "Admin")]
        [HttpGet("GetAllUsers")]
        public async Task<ActionResult<List<AdminUserResponseDto>>> GetAllUsers(
            [FromQuery] string? status)
        {
            var admin = await GetCurrentAdminAsync();

            if (admin == null)
            {
                return Forbid();
            }

            var query = _context.Users.AsQueryable();

            // Optional status filter:
            // Pending, Approved, Rejected, or Suspended.
            if (!string.IsNullOrWhiteSpace(status))
            {
                var allowedStatuses = new[]
                {
            "Pending",
            "Approved",
            "Rejected",
            "Suspended"
        };

                status = status.Trim();

                if (!allowedStatuses.Contains(
                    status,
                    StringComparer.OrdinalIgnoreCase))
                {
                    return BadRequest("Invalid account status.");
                }

                query = query.Where(u => u.AccountStatus == status);
            }

            var users = await query
                .OrderByDescending(u => u.CreatedAt)
                .Select(u => new AdminUserResponseDto
                {
                    UserID = u.UserID,
                    Email = u.Email,
                    FirstName = u.FirstName,
                    LastName = u.LastName,
                    ProfilePicture = u.ProfilePicture,
                    PreferredProgramID = u.PreferredProgramID,
                    PreferredProgramName = u.PreferredProgram != null
                        ? u.PreferredProgram.ProgramName
                        : null,
                    RoleName = u.Role.RoleName,
                    AccountStatus = u.AccountStatus,
                    CreatedAt = u.CreatedAt
                })
                .ToListAsync();

            return Ok(users);
        }


        [Authorize(Roles = "Admin")]
        [HttpGet("GetPendingUsers")]
        public async Task<ActionResult<List<UserResponseDto>>> GetPendingUsers()
        {
            var admin = await GetCurrentAdminAsync();

            if (admin == null)
            {
                return Forbid();
            }

            var users = await _context.Users
                .Where(u => u.AccountStatus == "Pending")
                .OrderBy(u => u.CreatedAt)
                .Select(u => new UserResponseDto
                {
                    UserID = u.UserID,
                    Email = u.Email,
                    FirstName = u.FirstName,
                    LastName = u.LastName,
                    Bio = u.Bio,
                    ProfilePicture = u.ProfilePicture,
                    PreferredProgramID = u.PreferredProgramID,
                    RoleName = u.Role.RoleName,
                    AccountStatus = u.AccountStatus
                })
                .ToListAsync();

            return Ok(users);
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("ApproveUser/{id:int}")]
        public async Task<IActionResult> ApproveUser(
            [FromRoute] int id)
        {
            var admin = await GetCurrentAdminAsync();

            if (admin == null)
            {
                return Forbid();
            }

            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.UserID == id);

            if (user == null)
            {
                return NotFound("User not found.");
            }

            if (user.AccountStatus != "Pending")
            {
                return BadRequest("Only pending accounts can be approved.");
            }

            user.AccountStatus = "Approved";

            _context.AuditLogs.Add(new AuditLog
            {
                UserID = admin.UserID,
                Action = "UserApproved",
                Details = $"Admin {admin.UserID} approved user {user.UserID}."
            });

            await _context.SaveChangesAsync();

            return NoContent();
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("RejectUser/{id:int}")]
        public async Task<IActionResult> RejectUser(
            [FromRoute] int id)
        {
            var admin = await GetCurrentAdminAsync();

            if (admin == null)
            {
                return Forbid();
            }

            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.UserID == id);

            if (user == null)
            {
                return NotFound("User not found.");
            }

            if (user.AccountStatus != "Pending")
            {
                return BadRequest("Only pending accounts can be rejected.");
            }

            user.AccountStatus = "Rejected";

            _context.AuditLogs.Add(new AuditLog
            {
                UserID = admin.UserID,
                Action = "UserRejected",
                Details = $"Admin {admin.UserID} rejected user {user.UserID}."
            });

            await _context.SaveChangesAsync();

            return NoContent();
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("SuspendUser/{id:int}")]
        public async Task<IActionResult> SuspendUser(
            [FromRoute] int id)
        {
            var admin = await GetCurrentAdminAsync();

            if (admin == null)
            {
                return Forbid();
            }

            if (admin.UserID == id)
            {
                return BadRequest("You cannot suspend your own account.");
            }

            var user = await _context.Users
                .Include(u => u.Role)
                .FirstOrDefaultAsync(u => u.UserID == id);

            if (user == null)
            {
                return NotFound("User not found.");
            }

            if (user.Role.RoleName == "Admin")
            {
                return BadRequest("Admin accounts cannot be suspended through this endpoint.");
            }

            if (user.AccountStatus != "Approved")
            {
                return BadRequest("Only approved accounts can be suspended.");
            }

            user.AccountStatus = "Suspended";

            _context.AuditLogs.Add(new AuditLog
            {
                UserID = admin.UserID,
                Action = "UserSuspended",
                Details = $"Admin {admin.UserID} suspended user {user.UserID}."
            });

            await _context.SaveChangesAsync();

            return NoContent();
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("ReactivateUser/{id:int}")]
        public async Task<IActionResult> ReactivateUser(
            [FromRoute] int id)
        {
            var admin = await GetCurrentAdminAsync();

            if (admin == null)
            {
                return Forbid();
            }

            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.UserID == id);

            if (user == null)
            {
                return NotFound("User not found.");
            }

            if (user.AccountStatus != "Suspended")
            {
                return BadRequest("Only suspended accounts can be reactivated.");
            }

            user.AccountStatus = "Approved";

            _context.AuditLogs.Add(new AuditLog
            {
                UserID = admin.UserID,
                Action = "UserReactivated",
                Details = $"Admin {admin.UserID} reactivated user {user.UserID}."
            });

            await _context.SaveChangesAsync();

            return NoContent();
        }

        // verify the currently logged-in Admin against the database.
        private async Task<User?> GetCurrentAdminAsync()
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdClaim, out int userId))
            {
                return null;
            }

            return await _context.Users
                .Include(u => u.Role)
                .FirstOrDefaultAsync(u =>
                    u.UserID == userId &&
                    u.AccountStatus == "Approved" &&
                    u.Role.RoleName == "Admin");
        }

    }
}
