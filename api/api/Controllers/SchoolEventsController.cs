using api.Data;
using api.DTOs.SchoolEvents;
using api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace api.Controllers
{
    [Authorize]
    [Route("api/[controller]")]
    [ApiController]
    public class SchoolEventsController : ControllerBase
    {
        private readonly SocContext _context;

        private static readonly string[] AllowedEventTypes =
        {
            "Academic",
            "SchoolEvent",
            "Announcement"
        };

        public SchoolEventsController(SocContext context)
        {
            _context = context;
        }

        // GET: api/SchoolEvents/GetAllEvents
        [HttpGet("GetAllEvents")]
        public async Task<ActionResult<List<SchoolEventResponseDto>>> GetAllEvents()
        {
            var events = await _context.SchoolEvents
                .Where(e => e.Creator.AccountStatus == "Approved")
                .OrderByDescending(e => e.CreatedAt)
                .Select(e => new SchoolEventResponseDto
                {
                    EventID = e.EventID,
                    CreatedBy = e.CreatedBy,

                    CreatorFirstName = e.Creator.FirstName,
                    CreatorLastName = e.Creator.LastName,

                    Title = e.Title,
                    Description = e.Description,
                    EventType = e.EventType,

                    CreatedAt = e.CreatedAt
                })
                .ToListAsync();

            return Ok(events);
        }

        // GET: api/SchoolEvents/GetEvent/1
        [HttpGet("GetEvent/{id:int}")]
        public async Task<ActionResult<SchoolEventResponseDto>> GetEvent(
            [FromRoute] int id)
        {
            var schoolEvent = await _context.SchoolEvents
                .Where(e => e.EventID == id &&
                            e.Creator.AccountStatus == "Approved")
                .Select(e => new SchoolEventResponseDto
                {
                    EventID = e.EventID,
                    CreatedBy = e.CreatedBy,

                    CreatorFirstName = e.Creator.FirstName,
                    CreatorLastName = e.Creator.LastName,

                    Title = e.Title,
                    Description = e.Description,
                    EventType = e.EventType,

                    CreatedAt = e.CreatedAt
                })
                .FirstOrDefaultAsync();

            if (schoolEvent == null)
            {
                return NotFound("School event not found.");
            }

            return Ok(schoolEvent);
        }

        // POST: api/SchoolEvents/AddEvent
        [Authorize(Roles = "Admin")]
        [HttpPost("AddEvent")]
        public async Task<ActionResult<SchoolEventResponseDto>> AddEvent(
            [FromBody] CreateSchoolEventDto createDto)
        {
            if (string.IsNullOrWhiteSpace(createDto.Title))
            {
                return BadRequest("Event title is required.");
            }

            if (!AllowedEventTypes.Contains(createDto.EventType))
            {
                return BadRequest(
                    "Invalid event type. Allowed types are Academic, SchoolEvent, and Announcement.");
            }

            var userIdClaim = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdClaim, out int userId))
            {
                return Unauthorized();
            }

            var admin = await _context.Users
                .FirstOrDefaultAsync(u => u.UserID == userId &&
                                          u.AccountStatus == "Approved");

            if (admin == null)
            {
                return Forbid();
            }

            var schoolEvent = new SchoolEvent
            {
                CreatedBy = userId,
                Title = createDto.Title.Trim(),
                Description = createDto.Description?.Trim(),
                EventType = createDto.EventType
            };

            _context.SchoolEvents.Add(schoolEvent);

            await _context.SaveChangesAsync();

            var response = new SchoolEventResponseDto
            {
                EventID = schoolEvent.EventID,
                CreatedBy = admin.UserID,

                CreatorFirstName = admin.FirstName,
                CreatorLastName = admin.LastName,

                Title = schoolEvent.Title,
                Description = schoolEvent.Description,
                EventType = schoolEvent.EventType,

                CreatedAt = schoolEvent.CreatedAt
            };

            return CreatedAtAction(
                nameof(GetEvent),
                new { id = schoolEvent.EventID },
                response
            );
        }

        // PUT: api/SchoolEvents/EditEvent/1
        [Authorize(Roles = "Admin")]
        [HttpPut("EditEvent/{id:int}")]
        public async Task<IActionResult> EditEvent(
            [FromRoute] int id,
            [FromBody] UpdateSchoolEventDto updateDto)
        {
            if (string.IsNullOrWhiteSpace(updateDto.Title))
            {
                return BadRequest("Event title is required.");
            }

            if (!AllowedEventTypes.Contains(updateDto.EventType))
            {
                return BadRequest(
                    "Invalid event type. Allowed types are Academic, SchoolEvent, and Announcement.");
            }

            var schoolEvent = await _context.SchoolEvents
                .FirstOrDefaultAsync(e => e.EventID == id);

            if (schoolEvent == null)
            {
                return NotFound("School event not found.");
            }

            schoolEvent.Title = updateDto.Title.Trim();
            schoolEvent.Description = updateDto.Description?.Trim();
            schoolEvent.EventType = updateDto.EventType;

            await _context.SaveChangesAsync();

            return NoContent();
        }

        // DELETE: api/SchoolEvents/DeleteEvent/1
        [Authorize(Roles = "Admin")]
        [HttpDelete("DeleteEvent/{id:int}")]
        public async Task<IActionResult> DeleteEvent(
            [FromRoute] int id)
        {
            var schoolEvent = await _context.SchoolEvents
                .FirstOrDefaultAsync(e => e.EventID == id);

            if (schoolEvent == null)
            {
                return NotFound("School event not found.");
            }

            _context.SchoolEvents.Remove(schoolEvent);

            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
