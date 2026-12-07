using api.Data;
using api.DTOs.Notifications;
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
    public class NotificationsController : ControllerBase
    {
        private readonly SocContext _context;

        public NotificationsController(SocContext context)
        {
            _context = context;
        }

        // GET: api/Notifications/GetMyNotifications
        [HttpGet("GetMyNotifications")]
        public async Task<ActionResult<List<NotificationResponseDto>>> GetMyNotifications()
        {
            var userIdClaim = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdClaim, out int userId))
            {
                return Unauthorized();
            }

            var notifications = await _context.Notifications
                .Where(n => n.RecipientID == userId)
                .OrderByDescending(n => n.CreatedAt)
                .Select(n => new NotificationResponseDto
                {
                    NotificationID = n.NotificationID,

                    ActorID = n.ActorID,
                    ActorFirstName = n.Actor.FirstName,
                    ActorLastName = n.Actor.LastName,
                    ActorProfilePicture = n.Actor.ProfilePicture,

                    NotificationType = n.NotificationType,

                    PostID = n.PostID,
                    CommentID = n.CommentID,

                    IsRead = n.IsRead,
                    CreatedAt = n.CreatedAt
                })
                .ToListAsync();

            return Ok(notifications);
        }

        // GET: api/Notifications/GetUnreadCount
        [HttpGet("GetUnreadCount")]
        public async Task<ActionResult<int>> GetUnreadCount()
        {
            var userIdClaim = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdClaim, out int userId))
            {
                return Unauthorized();
            }

            int unreadCount = await _context.Notifications
                .CountAsync(n => n.RecipientID == userId &&
                                 !n.IsRead);

            return Ok(new { unreadCount });
        }

        // PUT: api/Notifications/MarkAsRead/1
        [HttpPut("MarkAsRead/{id:int}")]
        public async Task<IActionResult> MarkAsRead(
            [FromRoute] int id)
        {
            var userIdClaim = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdClaim, out int userId))
            {
                return Unauthorized();
            }

            var notification = await _context.Notifications
                .FirstOrDefaultAsync(n =>
                    n.NotificationID == id &&
                    n.RecipientID == userId);

            if (notification == null)
            {
                return NotFound("Notification not found.");
            }

            notification.IsRead = true;

            await _context.SaveChangesAsync();

            return NoContent();
        }

        // PUT: api/Notifications/MarkAllAsRead
        [HttpPut("MarkAllAsRead")]
        public async Task<IActionResult> MarkAllAsRead()
        {
            var userIdClaim = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdClaim, out int userId))
            {
                return Unauthorized();
            }

            var unreadNotifications = await _context.Notifications
                .Where(n => n.RecipientID == userId &&
                            !n.IsRead)
                .ToListAsync();

            foreach (var notification in unreadNotifications)
            {
                notification.IsRead = true;
            }

            await _context.SaveChangesAsync();

            return NoContent();
        }

        // DELETE: api/Notifications/DeleteNotification/1
        [HttpDelete("DeleteNotification/{id:int}")]
        public async Task<IActionResult> DeleteNotification(
            [FromRoute] int id)
        {
            var userIdClaim = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdClaim, out int userId))
            {
                return Unauthorized();
            }

            var notification = await _context.Notifications
                .FirstOrDefaultAsync(n =>
                    n.NotificationID == id &&
                    n.RecipientID == userId);

            if (notification == null)
            {
                return NotFound("Notification not found.");
            }

            _context.Notifications.Remove(notification);

            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
