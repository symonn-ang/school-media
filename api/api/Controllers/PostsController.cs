using api.Data;
using api.DTOs.Posts;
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
    public class PostsController : ControllerBase
    {
        private readonly SocContext _context;

        public PostsController(SocContext context)
        {
            _context = context;
        }

        // GET: api/Posts/GetAllPosts
        [HttpGet("GetAllPosts")]
        public async Task<ActionResult<List<PostResponseDto>>> GetAllPosts()
        {
            var posts = await _context.Posts
                .Where(p => p.User.AccountStatus == "Approved")
                .OrderByDescending(p => p.CreatedAt)
                .Select(p => new PostResponseDto
                {
                    PostID = p.PostID,
                    UserID = p.UserID,

                    FirstName = p.User.FirstName,
                    LastName = p.User.LastName,
                    ProfilePicture = p.User.ProfilePicture,

                    Content = p.Content,
                    ImageURL = p.ImageURL,

                    LikeCount = p.LikeCount,
                    CommentCount = p.CommentCount,

                    CreatedAt = p.CreatedAt,
                    UpdatedAt = p.UpdatedAt
                })
                .ToListAsync();

            return Ok(posts);
        }

        // GET: api/Posts/GetPost/1
        [HttpGet("GetPost/{id:int}")]
        public async Task<ActionResult<PostResponseDto>> GetPost(
            [FromRoute] int id)
        {
            var post = await _context.Posts
                .Where(p => p.PostID == id &&
                            p.User.AccountStatus == "Approved")
                .Select(p => new PostResponseDto
                {
                    PostID = p.PostID,
                    UserID = p.UserID,

                    FirstName = p.User.FirstName,
                    LastName = p.User.LastName,
                    ProfilePicture = p.User.ProfilePicture,

                    Content = p.Content,
                    ImageURL = p.ImageURL,

                    LikeCount = p.LikeCount,
                    CommentCount = p.CommentCount,

                    CreatedAt = p.CreatedAt,
                    UpdatedAt = p.UpdatedAt
                })
                .FirstOrDefaultAsync();

            if (post == null)
            {
                return NotFound("Post not found.");
            }

            return Ok(post);
        }

        // POST: api/Posts/AddPost
        [HttpPost("AddPost")]
        public async Task<ActionResult<PostResponseDto>> AddPost(
            [FromBody] CreatePostDto createDto)
        {
            // Validate post content
            if (string.IsNullOrWhiteSpace(createDto.Content) &&
                string.IsNullOrWhiteSpace(createDto.ImageURL))
            {
                return BadRequest(
                    "A post must contain text, an image, or both.");
            }

            var userIdClaim = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdClaim, out int userId))
            {
                return Unauthorized();
            }

            var user = await _context.Users
                .Include(u => u.Role)
                .FirstOrDefaultAsync(u => u.UserID == userId);

            if (user == null || user.AccountStatus != "Approved")
            {
                return Forbid();
            }

            var post = new Post
            {
                UserID = userId,
                Content = string.IsNullOrWhiteSpace(createDto.Content)
                    ? null
                    : createDto.Content.Trim(),
                ImageURL = string.IsNullOrWhiteSpace(createDto.ImageURL)
                    ? null
                    : createDto.ImageURL.Trim()
            };

            _context.Posts.Add(post);

            await _context.SaveChangesAsync();

            var response = new PostResponseDto
            {
                PostID = post.PostID,
                UserID = user.UserID,

                FirstName = user.FirstName,
                LastName = user.LastName,
                ProfilePicture = user.ProfilePicture,

                Content = post.Content,
                ImageURL = post.ImageURL,

                LikeCount = post.LikeCount,
                CommentCount = post.CommentCount,

                CreatedAt = post.CreatedAt,
                UpdatedAt = post.UpdatedAt
            };

            return CreatedAtAction(
                nameof(GetPost),
                new { id = post.PostID },
                response
            );
        }

        // PUT: api/Posts/EditPost/1
        [HttpPut("EditPost/{id:int}")]
        public async Task<IActionResult> EditPost(
            [FromRoute] int id,
            [FromBody] UpdatePostDto updateDto)
        {
            var userIdClaim = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdClaim, out int userId))
            {
                return Unauthorized();
            }

            var post = await _context.Posts
                .FirstOrDefaultAsync(p => p.PostID == id);

            if (post == null)
            {
                return NotFound("Post not found.");
            }

            // Ensure the logged-in user owns the post
            if (post.UserID != userId)
            {
                return Forbid();
            }

            if (string.IsNullOrWhiteSpace(updateDto.Content) &&
                string.IsNullOrWhiteSpace(updateDto.ImageURL))
            {
                return BadRequest(
                    "A post must contain text, an image, or both.");
            }

            post.Content = string.IsNullOrWhiteSpace(updateDto.Content)
                ? null
                : updateDto.Content.Trim();

            post.ImageURL = string.IsNullOrWhiteSpace(updateDto.ImageURL)
                ? null
                : updateDto.ImageURL.Trim();

            post.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return NoContent();
        }

        // DELETE: api/Posts/DeletePost/1
        [HttpDelete("DeletePost/{id:int}")]
        public async Task<IActionResult> DeletePost(
            [FromRoute] int id)
        {
            var userIdClaim = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdClaim, out int userId))
            {
                return Unauthorized();
            }

            var post = await _context.Posts
                .FirstOrDefaultAsync(p => p.PostID == id);

            if (post == null)
            {
                return NotFound("Post not found.");
            }

            // Ensure the logged-in user owns the post
            if (post.UserID != userId)
            {
                return Forbid();
            }

            _context.Posts.Remove(post);

            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
