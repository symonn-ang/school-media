using api.Data;
using api.DTOs.Follows;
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
    public class FollowsController : ControllerBase
    {
        private readonly SocContext _context;

        public FollowsController(SocContext context)
        {
            _context = context;
        }

        // POST: api/Follows/FollowUser/2
        [HttpPost("FollowUser/{followingId:int}")]
        public async Task<IActionResult> FollowUser(
            [FromRoute] int followingId)
        {
            var userIdClaim = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdClaim, out int followerId))
            {
                return Unauthorized();
            }

            if (followerId == followingId)
            {
                return BadRequest("You cannot follow yourself.");
            }

            var follower = await _context.Users
                .FirstOrDefaultAsync(u => u.UserID == followerId);

            if (follower == null || follower.AccountStatus != "Approved")
            {
                return Forbid();
            }

            var following = await _context.Users
                .FirstOrDefaultAsync(u => u.UserID == followingId);

            if (following == null || following.AccountStatus != "Approved")
            {
                return NotFound("User not found.");
            }

            bool alreadyFollowing = await _context.Follows
                .AnyAsync(f => f.FollowerID == followerId &&
                               f.FollowingID == followingId);

            if (alreadyFollowing)
            {
                return Conflict("You are already following this user.");
            }

            var follow = new Follow
            {
                FollowerID = followerId,
                FollowingID = followingId
            };

            var notification = new Notification
            {
                ActorID = followerId,
                RecipientID = followingId,
                NotificationType = "Followed"
            };

            _context.Follows.Add(follow);
            _context.Notifications.Add(notification);

            await _context.SaveChangesAsync();

            return Ok("User followed successfully.");
        }

        // DELETE: api/Follows/UnfollowUser/2
        [HttpDelete("UnfollowUser/{followingId:int}")]
        public async Task<IActionResult> UnfollowUser(
            [FromRoute] int followingId)
        {
            var userIdClaim = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdClaim, out int followerId))
            {
                return Unauthorized();
            }

            var follow = await _context.Follows
                .FirstOrDefaultAsync(f =>
                    f.FollowerID == followerId &&
                    f.FollowingID == followingId);

            if (follow == null)
            {
                return NotFound("You are not following this user.");
            }

            _context.Follows.Remove(follow);

            await _context.SaveChangesAsync();

            return NoContent();
        }

        // GET: api/Follows/GetFollowers/2
        [HttpGet("GetFollowers/{userId:int}")]
        public async Task<ActionResult<List<UserFollowResponseDto>>> GetFollowers(
            [FromRoute] int userId)
        {
            bool userExists = await _context.Users
                .AnyAsync(u => u.UserID == userId &&
                               u.AccountStatus == "Approved");

            if (!userExists)
            {
                return NotFound("User not found.");
            }

            var followers = await _context.Follows
                .Where(f => f.FollowingID == userId &&
                            f.Follower.AccountStatus == "Approved")
                .Select(f => new UserFollowResponseDto
                {
                    UserID = f.Follower.UserID,
                    FirstName = f.Follower.FirstName,
                    LastName = f.Follower.LastName,
                    ProfilePicture = f.Follower.ProfilePicture
                })
                .ToListAsync();

            return Ok(followers);
        }

        // GET: api/Follows/GetFollowing/2
        [HttpGet("GetFollowing/{userId:int}")]
        public async Task<ActionResult<List<UserFollowResponseDto>>> GetFollowing(
            [FromRoute] int userId)
        {
            bool userExists = await _context.Users
                .AnyAsync(u => u.UserID == userId &&
                               u.AccountStatus == "Approved");

            if (!userExists)
            {
                return NotFound("User not found.");
            }

            var following = await _context.Follows
                .Where(f => f.FollowerID == userId &&
                            f.Following.AccountStatus == "Approved")
                .Select(f => new UserFollowResponseDto
                {
                    UserID = f.Following.UserID,
                    FirstName = f.Following.FirstName,
                    LastName = f.Following.LastName,
                    ProfilePicture = f.Following.ProfilePicture
                })
                .ToListAsync();

            return Ok(following);
        }
    }
}
