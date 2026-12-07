using api.Data;
using api.DTOs.AuditLogs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace api.Controllers
{
    [Authorize(Roles = "Admin")]
    [Route("api/[controller]")]
    [ApiController]
    public class AuditLogsController : ControllerBase
    {
        private readonly SocContext _context;

        public AuditLogsController(SocContext context)
        {
            _context = context;
        }

        // GET: api/AuditLogs/GetAllLogs
        [HttpGet("GetAllLogs")]
        public async Task<ActionResult<List<AuditLogResponseDto>>> GetAllLogs()
        {
            var logs = await _context.AuditLogs
                .OrderByDescending(l => l.CreatedAt)
                .Select(l => new AuditLogResponseDto
                {
                    LogID = l.LogID,

                    UserID = l.UserID,

                    UserFirstName = l.User != null
                        ? l.User.FirstName : null,

                    UserLastName = l.User != null
                        ? l.User.LastName : null,

                    Action = l.Action,
                    Details = l.Details,
                    CreatedAt = l.CreatedAt
                })
                .ToListAsync();

            return Ok(logs);
        }

        // GET: api/AuditLogs/GetLog/1
        [HttpGet("GetLog/{id:int}")]
        public async Task<ActionResult<AuditLogResponseDto>> GetLog(
            [FromRoute] int id)
        {
            var log = await _context.AuditLogs
                .Where(l => l.LogID == id)
                .Select(l => new AuditLogResponseDto
                {
                    LogID = l.LogID,

                    UserID = l.UserID,

                    UserFirstName = l.User != null
                        ? l.User.FirstName : null,

                    UserLastName = l.User != null
                        ? l.User.LastName : null,

                    Action = l.Action,
                    Details = l.Details,
                    CreatedAt = l.CreatedAt
                })
                .FirstOrDefaultAsync();

            if (log == null)
            {
                return NotFound("Audit log not found.");
            }

            return Ok(log);
        }
    }
}
