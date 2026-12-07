using api.Data;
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
    public class LikesController : ControllerBase
    {
        private readonly SocContext _context;

        public LikesController(SocContext context)
        {
            _context = context;
        }

        // POST: api/Likes/LikePost/1
        [HttpPost("LikePost/{postId:int}")]
        public async Task<IActionResult> LikePost(
            [FromRoute] int postId)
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

            bool alreadyLiked = await _context.Likes
                .AnyAsync(l => l.UserID == userId &&
                               l.PostID == postId);

            if (alreadyLiked)
            {
                return Conflict("You have already liked this post.");
            }

            var like = new Like
            {
                UserID = userId,
                PostID = postId
            };

            _context.Likes.Add(like);

            post.LikeCount++;

            await _context.SaveChangesAsync();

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
            var userIdClaim = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdClaim, out int userId))
            {
                return Unauthorized();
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
                .FirstOrDefaultAsync(l => l.UserID == userId &&
                                          l.PostID == postId);

            if (like == null)
            {
                return NotFound("You have not liked this post.");
            }

            _context.Likes.Remove(like);

            post.LikeCount = Math.Max(0, post.LikeCount - 1);

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Post unliked successfully.",
                likeCount = post.LikeCount
            });
        }
    }
}