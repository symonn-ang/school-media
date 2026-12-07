using api.Data;
using api.DTOs.Auth;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class RolesController : ControllerBase
    {
        private readonly SocContext _context;

        public RolesController(SocContext context)
        {
            _context = context;
        }

        // GET: api/Roles/GetRegistrationRoles
        [AllowAnonymous]
        [HttpGet("GetRegistrationRoles")]
        public async Task<ActionResult<List<RoleResponseDto>>> GetRegistrationRoles()
        {
            var roles = await _context.Roles
                .Where(r => r.RoleName == "Student" || r.RoleName == "Teacher")
                .Select(r => new RoleResponseDto
                {
                    RoleID = r.RoleID,
                    RoleName = r.RoleName
                })
                .ToListAsync();

            return Ok(roles);
        }
    }
}
