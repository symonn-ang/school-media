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
    public class CommentLikesController : ControllerBase
    {
        private readonly SocContext _context;

        public CommentLikesController(SocContext context)
        {
            _context = context;
        }

        [HttpPost("LikeComment/{commentId:int}")]
        public async Task<IActionResult> LikeComment(
            [FromRoute] int commentId)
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

            var comment = await _context.Comments
                .FirstOrDefaultAsync(c => c.CommentID == commentId &&
                    c.User.AccountStatus == "Approved" &&
                    c.Post.User.AccountStatus == "Approved" &&
                    !c.Post.IsDeleted);

            if (comment == null)
            {
                return NotFound("Comment not found.");
            }

            bool alreadyLiked = await _context.CommentLikes
                .AnyAsync(cl => cl.UserID == userId &&
                                cl.CommentID == commentId);

            if (alreadyLiked)
            {
                return Conflict("You have already liked this comment.");
            }

            var commentLike = new CommentLike
            {
                UserID = userId,
                CommentID = commentId
            };

            _context.CommentLikes.Add(commentLike);

            comment.LikeCount++;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Comment liked successfully.",
                likeCount = comment.LikeCount
            });
        }

        [HttpDelete("UnlikeComment/{commentId:int}")]
        public async Task<IActionResult> UnlikeComment(
            [FromRoute] int commentId)
        {
            var userIdClaim = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdClaim, out int userId))
            {
                return Unauthorized();
            }

            var comment = await _context.Comments
                .FirstOrDefaultAsync(c => c.CommentID == commentId &&
                    !c.Post.IsDeleted &&
                    c.User.AccountStatus == "Approved" &&
                    c.Post.User.AccountStatus == "Approved");

            if (comment == null)
            {
                return NotFound("Comment not found.");
            }

            var commentLike = await _context.CommentLikes
                .FirstOrDefaultAsync(cl => cl.UserID == userId &&
                                           cl.CommentID == commentId);

            if (commentLike == null)
            {
                return NotFound("You have not liked this comment.");
            }

            _context.CommentLikes.Remove(commentLike);

            comment.LikeCount = Math.Max(0, comment.LikeCount - 1);

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Comment unliked successfully.",
                likeCount = comment.LikeCount
            });
        }
    }
}