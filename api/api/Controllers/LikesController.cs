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
    public class LikesController : ControllerBase
    {
        private readonly SocContext _context;

        public LikesController(SocContext context)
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

        // POST: api/Likes/LikePost/1
        [HttpPost("LikePost/{postId:int}")]
        public async Task<IActionResult> LikePost(
            [FromRoute] int postId)
        {
            var userId = await GetApprovedUserId();

            if (userId == null)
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

            bool alreadyLiked = await _context.Likes
                .AnyAsync(l => l.UserID == userId.Value &&
                               l.PostID == postId);

            if (alreadyLiked)
            {
                return Conflict("You have already liked this post.");
            }

            var like = new Like
            {
                UserID = userId.Value,
                PostID = postId
            };

            _context.Likes.Add(like);

            //post.LikeCount++;

            // Notify the post owner, but not when liking their own post.
            if (post.UserID != userId.Value)
            {
                var notification = new Notification
                {
                    RecipientID = post.UserID,
                    ActorID = userId.Value,
                    NotificationType = "PostLiked",
                    PostID = postId,
                    CommentID = null,
                    IsRead = false,
                    CreatedAt = DateTime.UtcNow
                };

                _context.Notifications.Add(notification);
            }

            await _context.SaveChangesAsync();
            await _context.Entry(post).ReloadAsync();

            return Ok(new
            {
                message = "Post liked successfully.",
                likeCount = post.LikeCount
            });
        }

        // DELETE: api/Likes/UnlikePost/1
        [HttpDelete("UnlikePost/{postId:int}")]
        public async Task<IActionResult> UnlikePost(
            [FromRoute] int postId)
        {
            var userId = await GetApprovedUserId();

            if (userId == null)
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

            var like = await _context.Likes
                .FirstOrDefaultAsync(l => l.UserID == userId.Value &&
                                          l.PostID == postId);

            if (like == null)
            {
                return NotFound("You have not liked this post.");
            }

            _context.Likes.Remove(like);

            //post.LikeCount = Math.Max(0, post.LikeCount - 1);

            await _context.SaveChangesAsync();
            await _context.Entry(post).ReloadAsync();

            return Ok(new
            {
                message = "Post unliked successfully.",
                likeCount = post.LikeCount
            });
        }
    }
}
