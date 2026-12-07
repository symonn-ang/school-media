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
                            c.User.AccountStatus == "Approved")
                .OrderBy(c => c.CreatedAt)
                .Select(c => new CommentResponseDto
                {
                    CommentID = c.CommentID,
                    PostID = c.PostID,
                    UserID = c.UserID,

                    FirstName = c.User.FirstName,
                    LastName = c.User.LastName,
                    ProfilePicture = c.User.ProfilePicture,

                    Content = c.Content,
                    LikeCount = c.LikeCount,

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

            _context.Comments.Add(comment);

            post.CommentCount++;

            await _context.SaveChangesAsync();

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

            var comment = await _context.Comments
                .Include(c => c.Post)
                .FirstOrDefaultAsync(c => c.CommentID == id);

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

            var comment = await _context.Comments
                .FirstOrDefaultAsync(c => c.CommentID == id);

            if (comment == null)
            {
                return NotFound("Comment not found.");
            }

            if (comment.UserID != userId)
            {
                return Forbid();
            }

            var post = await _context.Posts
                .FirstOrDefaultAsync(p => p.PostID == comment.PostID);

            if (post != null)
            {
                post.CommentCount = Math.Max(0, post.CommentCount - 1);
            }

            // Remove likes belonging to this comment
            var commentLikes = await _context.CommentLikes
                .Where(cl => cl.CommentID == id)
                .ToListAsync();

            _context.CommentLikes.RemoveRange(commentLikes);

            // Preserve notifications, but detach their comment reference
            var notifications = await _context.Notifications
                .Where(n => n.CommentID == id)
                .ToListAsync();

            foreach (var notification in notifications)
            {
                notification.CommentID = null;
            }

            _context.Comments.Remove(comment);

            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}