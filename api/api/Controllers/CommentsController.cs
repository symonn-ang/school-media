
using api.Data;
using api.DTOs.Comments;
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
    public class CommentsController : ControllerBase
    {
        private readonly SocContext _context;

        public CommentsController(SocContext context)
        {
            _context = context;
        }

        // GET: api/Comments/GetPostComments/1
        [HttpGet("GetPostComments/{postId:int}")]
        public async Task<ActionResult<List<CommentResponseDto>>> GetPostComments(
            [FromRoute] int postId)
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdClaim, out int userId))
            {
                return Unauthorized();
            }

            var postExists = await _context.Posts
                .AnyAsync(p => p.PostID == postId &&
                               !p.IsDeleted &&
                               p.User.AccountStatus == "Approved");

            if (!postExists)
            {
                return NotFound("Post not found.");
            }

            var comments = await _context.Comments
                .Where(c => c.PostID == postId &&
                            !c.IsDeleted &&
                            c.User.AccountStatus == "Approved")
                .OrderByDescending(c => c.CreatedAt)
                .ThenByDescending(c => c.CommentID)
                .Select(c => new CommentResponseDto
                {
                    CommentID = c.CommentID,
                    PostID = c.PostID,
                    UserID = c.UserID,
                    Email = c.User.Email,
                    FirstName = c.User.FirstName,
                    LastName = c.User.LastName,
                    ProfilePicture = c.User.ProfilePicture,

                    Content = c.Content,
                    LikeCount = c.LikeCount,
                    IsLiked = _context.CommentLikes.Any(cl =>
                    cl.CommentID == c.CommentID &&
                    cl.UserID == userId),

                    CreatedAt = c.CreatedAt,
                    UpdatedAt = c.UpdatedAt
                })
                .ToListAsync();

            return Ok(comments);
        }

        // POST: api/Comments/AddComment/1
        [HttpPost("AddComment/{postId:int}")]
        public async Task<ActionResult<CommentResponseDto>> AddComment(
            [FromRoute] int postId,
            [FromBody] CreateCommentDto createDto)
        {
            var userIdClaim = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdClaim, out int userId))
            {
                return Unauthorized();
            }

            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.UserID == userId);

            if (user == null || user.AccountStatus != "Approved")
            {
                return Forbid();
            }

            var post = await _context.Posts
                .FirstOrDefaultAsync(p => p.PostID == postId &&
                                          !p.IsDeleted &&
                                          p.User.AccountStatus == "Approved");

            if (post == null)
            {
                return NotFound("Post not found.");
            }

            if (string.IsNullOrWhiteSpace(createDto.Content))
            {
                return BadRequest("Comment content is required.");
            }

            var comment = new Comment
            {
                PostID = postId,
                UserID = userId,
                Content = createDto.Content.Trim()
            };

            await using var transaction = await _context.Database
                .BeginTransactionAsync();

            _context.Comments.Add(comment);

            post.CommentCount++;

            await _context.SaveChangesAsync();

            // Notify the post owner, unless they commented on their own post.
            if (post.UserID != userId)
            {
                var notification = new Notification
                {
                    RecipientID = post.UserID,
                    ActorID = userId,
                    NotificationType = "Commented",
                    PostID = postId,
                    CommentID = comment.CommentID,
                    IsRead = false,
                    CreatedAt = DateTime.UtcNow
                };

                _context.Notifications.Add(notification);

                await _context.SaveChangesAsync();
            }

            await transaction.CommitAsync();

            var response = new CommentResponseDto
            {
                CommentID = comment.CommentID,
                PostID = comment.PostID,
                UserID = user.UserID,

                FirstName = user.FirstName,
                LastName = user.LastName,
                ProfilePicture = user.ProfilePicture,

                Content = comment.Content,
                LikeCount = comment.LikeCount,
                IsLiked = false,

                CreatedAt = comment.CreatedAt,
                UpdatedAt = comment.UpdatedAt
            };

            return StatusCode(
                StatusCodes.Status201Created,
                response
            );
        }

        // PUT: api/Comments/EditComment/1
        [HttpPut("EditComment/{id:int}")]
        public async Task<IActionResult> EditComment(
            [FromRoute] int id,
            [FromBody] UpdateCommentDto updateDto)
        {
            var userIdClaim = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdClaim, out int userId))
            {
                return Unauthorized();
            }

            var userIsApproved = await _context.Users
                .AnyAsync(u => u.UserID == userId &&
                               u.AccountStatus == "Approved");

            if (!userIsApproved)
            {
                return Forbid();
            }

            var comment = await _context.Comments
                .Include(c => c.Post)
                .FirstOrDefaultAsync(c => c.CommentID == id &&
                                          !c.IsDeleted);

            if (comment == null || comment.Post.IsDeleted)
            {
                return NotFound("Comment not found.");
            }

            if (comment.UserID != userId)
            {
                return Forbid();
            }

            if (string.IsNullOrWhiteSpace(updateDto.Content))
            {
                return BadRequest("Comment content is required.");
            }

            comment.Content = updateDto.Content.Trim();
            comment.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return NoContent();
        }

        // DELETE: api/Comments/DeleteComment/1
        // Users can delete their own comments.
        [HttpDelete("DeleteComment/{id:int}")]
        public async Task<IActionResult> DeleteComment(
            [FromRoute] int id)
        {
            var userIdClaim = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdClaim, out int userId))
            {
                return Unauthorized();
            }

            var userIsApproved = await _context.Users
                .AnyAsync(u => u.UserID == userId &&
                               u.AccountStatus == "Approved");

            if (!userIsApproved)
            {
                return Forbid();
            }

            var comment = await _context.Comments
                .FirstOrDefaultAsync(c => c.CommentID == id &&
                                          !c.IsDeleted);

            if (comment == null)
            {
                return NotFound("Comment not found.");
            }

            if (comment.UserID != userId)
            {
                return Forbid();
            }

            return await SoftDeleteComment(comment, userId);
        }

        // DELETE: api/Comments/AdminDeleteComment/1
        // Admins can delete any comment for moderation.
        [Authorize(Roles = "Admin")]
        [HttpDelete("AdminDeleteComment/{id:int}")]
        public async Task<IActionResult> AdminDeleteComment(
            [FromRoute] int id)
        {
            var userIdClaim = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdClaim, out int adminId))
            {
                return Unauthorized();
            }

            var isApprovedAdmin = await _context.Users
                .AnyAsync(u => u.UserID == adminId &&
                               u.AccountStatus == "Approved" &&
                               u.Role.RoleName == "Admin");

            if (!isApprovedAdmin)
            {
                return Forbid();
            }

            var comment = await _context.Comments
                .FirstOrDefaultAsync(c => c.CommentID == id &&
                                          !c.IsDeleted);

            if (comment == null)
            {
                return NotFound("Comment not found.");
            }

            _context.AuditLogs.Add(new AuditLog
            {
                UserID = adminId,
                Action = "CommentRemovedByAdmin",
                Details = $"Admin {adminId} removed comment {comment.CommentID} from post {comment.PostID}, created by user {comment.UserID}."
            });

            return await SoftDeleteComment(comment, adminId);
        }

        // Shared soft-delete logic
        private async Task<IActionResult> SoftDeleteComment(
            Comment comment,
            int deletingUserId)
        {
            var post = await _context.Posts
                .FirstOrDefaultAsync(p => p.PostID == comment.PostID);

            comment.IsDeleted = true;
            comment.DeletedAt = DateTime.UtcNow;
            comment.DeletedBy = deletingUserId;

            if (post != null)
            {
                post.CommentCount = Math.Max(
                    0,
                    post.CommentCount - 1
                );
            }

            // Keeping comment likes, reports, and notifications.
            // They remain useful for moderation and historical records.

            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
