using api.Data;
using api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace api.Controllers
{
    [Authorize]
    [Route("api/[controller]")]
    [ApiController]
    public class CommentLikesController : ControllerBase
    {
        private readonly SocContext _context;

        public CommentLikesController(SocContext context)
        {
            _context = context;
        }

        private async Task<int?> GetApprovedUserId()
        {
            var userIdClaim = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdClaim, out int userId))
            {
                return null;
            }

            bool isApproved = await _context.Users
                .AnyAsync(u => u.UserID == userId &&
                               u.AccountStatus == "Approved");

            return isApproved ? userId : null;
        }

        // POST: api/CommentLikes/LikeComment/1
        [HttpPost("LikeComment/{commentId:int}")]
        public async Task<IActionResult> LikeComment(
            [FromRoute] int commentId)
        {
            var userId = await GetApprovedUserId();

            if (userId == null)
            {
                return Forbid();
            }

            var comment = await _context.Comments
                .FirstOrDefaultAsync(c => c.CommentID == commentId &&
                    !c.IsDeleted &&
                    c.User.AccountStatus == "Approved" &&
                    c.Post.User.AccountStatus == "Approved" &&
                    !c.Post.IsDeleted);

            if (comment == null)
            {
                return NotFound("Comment not found.");
            }

            bool alreadyLiked = await _context.CommentLikes
                .AnyAsync(cl => cl.UserID == userId.Value &&
                                cl.CommentID == commentId);

            if (alreadyLiked)
            {
                return Conflict("You have already liked this comment.");
            }

            var commentLike = new CommentLike
            {
                UserID = userId.Value,
                CommentID = commentId
            };

            _context.CommentLikes.Add(commentLike);

            //comment.LikeCount++;

            // Notify the comment owner, but not when liking their own comment.
            if (comment.UserID != userId.Value)
            {
                var notification = new Notification
                {
                    RecipientID = comment.UserID,
                    ActorID = userId.Value,
                    NotificationType = "CommentLiked",
                    PostID = comment.PostID,
                    CommentID = commentId,
                    IsRead = false,
                    CreatedAt = DateTime.UtcNow
                };

                _context.Notifications.Add(notification);
            }

            await _context.SaveChangesAsync();
            await _context.Entry(comment).ReloadAsync();

            return Ok(new
            {
                message = "Comment liked successfully.",
                likeCount = comment.LikeCount
            });
        }

        // DELETE: api/CommentLikes/UnlikeComment/1
        [HttpDelete("UnlikeComment/{commentId:int}")]
        public async Task<IActionResult> UnlikeComment(
            [FromRoute] int commentId)
        {
            var userId = await GetApprovedUserId();

            if (userId == null)
            {
                return Forbid();
            }

            var comment = await _context.Comments
                .FirstOrDefaultAsync(c => c.CommentID == commentId &&
                    !c.IsDeleted &&
                    !c.Post.IsDeleted &&
                    c.User.AccountStatus == "Approved" &&
                    c.Post.User.AccountStatus == "Approved");

            if (comment == null)
            {
                return NotFound("Comment not found.");
            }

            var commentLike = await _context.CommentLikes
                .FirstOrDefaultAsync(cl => cl.UserID == userId.Value &&
                                           cl.CommentID == commentId);

            if (commentLike == null)
            {
                return NotFound("You have not liked this comment.");
            }

            _context.CommentLikes.Remove(commentLike);

            //comment.LikeCount = Math.Max(
            //    0,
            //    comment.LikeCount - 1
            //);

            await _context.SaveChangesAsync();
            await _context.Entry(comment).ReloadAsync();

            return Ok(new
            {
                message = "Comment unliked successfully.",
                likeCount = comment.LikeCount
            });
        }
    }
}
