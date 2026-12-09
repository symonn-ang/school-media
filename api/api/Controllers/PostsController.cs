using api.Data;
using api.DTOs.Posts;
using api.Models;
using api.Services.Storage;
using Microsoft.AspNetCore.Authorization;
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
        private readonly BlobStorageService _blobStorage;

        private const long MaxImageSize = 5 * 1024 * 1024;

        private static readonly string[] AllowedImageTypes =
        {
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/gif"
        };

        public PostsController(
            SocContext context,
            BlobStorageService blobStorage)
        {
            _context = context;
            _blobStorage = blobStorage;
        }

        private bool IsValidImage(IFormFile? image)
        {
            return image != null &&
                   image.Length > 0 &&
                   image.Length <= MaxImageSize &&
                   AllowedImageTypes.Contains(
                       image.ContentType.ToLowerInvariant());
        }

        private async Task<string> UploadImageAsync(IFormFile image)
        {
            using var stream = image.OpenReadStream();

            return await _blobStorage.UploadImageAsync(
                stream,
                image.ContentType.ToLowerInvariant());
        }

        // GET: api/Posts/GetAllPosts
        [HttpGet("GetAllPosts")]
        public async Task<ActionResult<List<PostResponseDto>>> GetAllPosts()
        {
            var userIdClaim = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdClaim, out int userId))
                return Unauthorized();

            var userIsApproved = await _context.Users
                .AnyAsync(u => u.UserID == userId &&
                               u.AccountStatus == "Approved");

            if (!userIsApproved)
                return Forbid();

            var posts = await _context.Posts
                .Where(p => !p.IsDeleted &&
                            p.User.AccountStatus == "Approved")
                .OrderByDescending(p => p.CreatedAt)
                .Select(p => new PostResponseDto
                {
                    PostID = p.PostID,
                    UserID = p.UserID,

                    FirstName = p.User.FirstName,
                    LastName = p.User.LastName,
                    Email = p.User.Email,
                    ProfilePicture = p.User.ProfilePicture,

                    Content = p.Content,
                    ImageURL = p.ImageURL,

                    LikeCount = p.LikeCount,
                    CommentCount = p.CommentCount,

                    IsLiked = _context.Likes.Any(l =>
                        l.PostID == p.PostID &&
                        l.UserID == userId),

                    CreatedAt = p.CreatedAt,
                    UpdatedAt = p.UpdatedAt
                })
                .ToListAsync();

            return Ok(posts);
        }


        // GET: api/Posts/GetForYouPosts
        [HttpGet("GetForYouPosts")]
        public async Task<ActionResult<List<PostResponseDto>>> GetForYouPosts()
        {
            var userIdClaim = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdClaim, out int userId))
                return Unauthorized();

            var currentUser = await _context.Users
                .Where(u => u.UserID == userId &&
                            u.AccountStatus == "Approved")
                .Select(u => new
                {
                    u.PreferredProgramID
                })
                .FirstOrDefaultAsync();

            if (currentUser == null)
                return Forbid();

            var posts = await _context.Posts
                .Where(p =>
                    !p.IsDeleted &&
                    p.User.AccountStatus == "Approved" &&
                    (
                        // Include the current user's own posts.
                        p.UserID == userId ||

                        // Include posts from users they follow.
                        _context.Follows.Any(f =>
                            f.FollowerID == userId &&
                            f.FollowingID == p.UserID) ||

                        // Include posts from users in the same academic program.
                        (currentUser.PreferredProgramID.HasValue &&
                         p.User.PreferredProgramID ==
                            currentUser.PreferredProgramID)
                    )
                )
                .OrderByDescending(p => p.CreatedAt)
                .Select(p => new PostResponseDto
                {
                    PostID = p.PostID,
                    UserID = p.UserID,

                    FirstName = p.User.FirstName,
                    LastName = p.User.LastName,
                    Email = p.User.Email,
                    ProfilePicture = p.User.ProfilePicture,

                    Content = p.Content,
                    ImageURL = p.ImageURL,

                    LikeCount = p.LikeCount,
                    CommentCount = p.CommentCount,

                    IsLiked = _context.Likes.Any(l =>
                        l.PostID == p.PostID &&
                        l.UserID == userId),

                    CreatedAt = p.CreatedAt,
                    UpdatedAt = p.UpdatedAt
                })
                .ToListAsync();

            return Ok(posts);
        }



        // GET: api/Posts/SearchPosts?query=keyword
        [HttpGet("SearchPosts")]
        public async Task<ActionResult<List<PostResponseDto>>> SearchPosts(
            [FromQuery] string? query)
        {
            var userIdClaim = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdClaim, out int userId))
                return Unauthorized();

            var userIsApproved = await _context.Users
                .AnyAsync(u => u.UserID == userId &&
                               u.AccountStatus == "Approved");

            if (!userIsApproved)
                return Forbid();

            if (string.IsNullOrWhiteSpace(query))
                return BadRequest("Search query cannot be empty.");

            // Split the search query into individual keywords.
            var keywords = query
                .Trim()
                .Split(' ', StringSplitOptions.RemoveEmptyEntries);

            var postsQuery = _context.Posts
                .Where(p =>
                    !p.IsDeleted &&
                    p.User.AccountStatus == "Approved" &&
                    p.Content != null);

            // Every keyword must appear somewhere in the post content.
            foreach (var keyword in keywords)
            {
                var searchKeyword = keyword;

                postsQuery = postsQuery.Where(p =>
                    EF.Functions.Like(
                        p.Content!,
                        $"%{searchKeyword}%"));
            }

            var posts = await postsQuery
                .OrderByDescending(p => p.CreatedAt)
                .Select(p => new PostResponseDto
                {
                    PostID = p.PostID,
                    UserID = p.UserID,

                    FirstName = p.User.FirstName,
                    LastName = p.User.LastName,
                    Email = p.User.Email,
                    ProfilePicture = p.User.ProfilePicture,

                    Content = p.Content,
                    ImageURL = p.ImageURL,

                    LikeCount = p.LikeCount,
                    CommentCount = p.CommentCount,

                    IsLiked = _context.Likes.Any(l =>
                        l.PostID == p.PostID &&
                        l.UserID == userId),

                    CreatedAt = p.CreatedAt,
                    UpdatedAt = p.UpdatedAt
                })
                .ToListAsync();

            return Ok(posts);
        }


        [HttpGet("GetCommentedPosts")]
        public async Task<ActionResult<IEnumerable<PostResponseDto>>> GetCommentedPosts()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (!int.TryParse(userIdClaim, out int userId))
                return Unauthorized();

            var currentUser = await _context.Users
                .FirstOrDefaultAsync(u => u.UserID == userId);

            if (currentUser == null || currentUser.AccountStatus != "Approved")
                return Forbid();

            var posts = await _context.Posts
                .Where(p =>
                    !p.IsDeleted &&
                    p.User.AccountStatus == "Approved" &&
                    p.Comments.Any(c =>
                        !c.IsDeleted &&
                        c.UserID == userId
                    )
                )
                .OrderByDescending(p => p.CreatedAt)
                .Select(p => new PostResponseDto
                {
                    PostID = p.PostID,
                    UserID = p.UserID,
                    FirstName = p.User.FirstName,
                    LastName = p.User.LastName,
                    Email = p.User.Email,
                    ProfilePicture = p.User.ProfilePicture,
                    Content = p.Content,
                    ImageURL = p.ImageURL,
                    LikeCount = p.LikeCount,
                    CommentCount = p.CommentCount,
                    IsLiked = _context.Likes.Any(l =>
                        l.PostID == p.PostID &&
                        l.UserID == userId
                    ),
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
            var userIdClaim = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdClaim, out int userId))
                return Unauthorized();

            var userIsApproved = await _context.Users
                .AnyAsync(u => u.UserID == userId &&
                               u.AccountStatus == "Approved");

            if (!userIsApproved)
                return Forbid();

            var post = await _context.Posts
                .Where(p => p.PostID == id &&
                            !p.IsDeleted &&
                            p.User.AccountStatus == "Approved")
                .Select(p => new PostResponseDto
                {
                    PostID = p.PostID,
                    UserID = p.UserID,

                    FirstName = p.User.FirstName,
                    LastName = p.User.LastName,
                    Email = p.User.Email,
                    ProfilePicture = p.User.ProfilePicture,

                    Content = p.Content,
                    ImageURL = p.ImageURL,

                    LikeCount = p.LikeCount,
                    CommentCount = p.CommentCount,

                    IsLiked = _context.Likes.Any(l =>
                        l.PostID == p.PostID &&
                        l.UserID == userId),

                    CreatedAt = p.CreatedAt,
                    UpdatedAt = p.UpdatedAt
                })
                .FirstOrDefaultAsync();

            if (post == null)
                return NotFound("Post not found.");

            return Ok(post);
        }

        // POST: api/Posts/AddPost
        [HttpPost("AddPost")]
        [Consumes("multipart/form-data")]
        public async Task<ActionResult<PostResponseDto>> AddPost(
            [FromForm] CreatePostDto createDto)
        {
            if (string.IsNullOrWhiteSpace(createDto.Content) &&
                createDto.Image == null)
            {
                return BadRequest(
                    "A post must contain text, an image, or both.");
            }

            if (createDto.Image != null &&
                !IsValidImage(createDto.Image))
            {
                return BadRequest(
                    "Invalid image. Allowed formats: JPEG, PNG, WebP, GIF. Maximum size: 5 MB.");
            }

            var userIdClaim = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdClaim, out int userId))
                return Unauthorized();

            var user = await _context.Users
                .Include(u => u.Role)
                .FirstOrDefaultAsync(u => u.UserID == userId);

            if (user == null || user.AccountStatus != "Approved")
                return Forbid();

            string? imageUrl = null;

            try
            {
                if (createDto.Image != null)
                {
                    imageUrl = await UploadImageAsync(createDto.Image);
                }

                var post = new Post
                {
                    UserID = userId,

                    Content = string.IsNullOrWhiteSpace(createDto.Content)
                        ? null
                        : createDto.Content.Trim(),

                    ImageURL = imageUrl
                };

                _context.Posts.Add(post);

                await _context.SaveChangesAsync();

                var response = new PostResponseDto
                {
                    PostID = post.PostID,
                    UserID = user.UserID,

                    FirstName = user.FirstName,
                    LastName = user.LastName,
                    Email = user.Email,
                    ProfilePicture = user.ProfilePicture,

                    Content = post.Content,
                    ImageURL = post.ImageURL,

                    LikeCount = post.LikeCount,
                    CommentCount = post.CommentCount,
                    IsLiked = false,

                    CreatedAt = post.CreatedAt,
                    UpdatedAt = post.UpdatedAt
                };

                return CreatedAtAction(
                    nameof(GetPost),
                    new { id = post.PostID },
                    response);
            }
            catch
            {
                if (imageUrl != null)
                    await _blobStorage.DeleteImageAsync(imageUrl);

                throw;
            }
        }

        // PUT: api/Posts/EditPost/1
        [HttpPut("EditPost/{id:int}")]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> EditPost(
            [FromRoute] int id,
            [FromForm] UpdatePostDto updateDto)
        {
            var userIdClaim = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdClaim, out int userId))
                return Unauthorized();

            var userIsApproved = await _context.Users
                .AnyAsync(u => u.UserID == userId &&
                               u.AccountStatus == "Approved");

            if (!userIsApproved)
                return Forbid();

            var post = await _context.Posts
                .FirstOrDefaultAsync(p =>
                    p.PostID == id && !p.IsDeleted);

            if (post == null)
                return NotFound("Post not found.");

            if (post.UserID != userId)
                return Forbid();

            if (updateDto.Image != null && updateDto.RemoveImage)
            {
                return BadRequest(
                    "You cannot upload and remove an image at the same time.");
            }

            if (updateDto.Image != null &&
                !IsValidImage(updateDto.Image))
            {
                return BadRequest(
                    "Invalid image. Allowed formats: JPEG, PNG, WebP, GIF. Maximum size: 5 MB.");
            }

            var newContent = string.IsNullOrWhiteSpace(updateDto.Content)
                ? null
                : updateDto.Content.Trim();

            if (newContent == null &&
                updateDto.Image == null &&
                (updateDto.RemoveImage || post.ImageURL == null))
            {
                return BadRequest(
                    "A post must contain text, an image, or both.");
            }

            var oldImageUrl = post.ImageURL;
            string? newImageUrl = null;

            try
            {
                if (updateDto.Image != null)
                {
                    newImageUrl = await UploadImageAsync(updateDto.Image);
                    post.ImageURL = newImageUrl;
                }
                else if (updateDto.RemoveImage)
                {
                    post.ImageURL = null;
                }

                post.Content = newContent;
                post.UpdatedAt = DateTime.UtcNow;

                await _context.SaveChangesAsync();

                // Delete the previous image only after the database
                // successfully saves the replacement/removal.
                if (oldImageUrl != null &&
                    (updateDto.Image != null || updateDto.RemoveImage))
                {
                    await _blobStorage.DeleteImageAsync(oldImageUrl);
                }

                return NoContent();
            }
            catch
            {
                // If saving failed, clean up the newly uploaded image.
                if (newImageUrl != null)
                    await _blobStorage.DeleteImageAsync(newImageUrl);

                throw;
            }
        }

        // DELETE: api/Posts/DeletePost/1
        [HttpDelete("DeletePost/{id:int}")]
        public async Task<IActionResult> DeletePost(
            [FromRoute] int id)
        {
            var userIdClaim = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdClaim, out int userId))
                return Unauthorized();

            var userIsApproved = await _context.Users
                .AnyAsync(u => u.UserID == userId &&
                               u.AccountStatus == "Approved");

            if (!userIsApproved)
                return Forbid();

            var post = await _context.Posts
                .FirstOrDefaultAsync(p => p.PostID == id);

            if (post == null || post.IsDeleted)
                return NotFound("Post not found.");

            if (post.UserID != userId)
                return Forbid();

            post.IsDeleted = true;
            post.DeletedAt = DateTime.UtcNow;
            post.DeletedBy = userId;

            var auditLog = new AuditLog
            {
                UserID = userId,
                Action = "PostDeleted",
                Details = $"User {userId} deleted their own post {post.PostID}."
            };

            _context.AuditLogs.Add(auditLog);

            await _context.SaveChangesAsync();

            if (post.ImageURL != null)
                await _blobStorage.DeleteImageAsync(post.ImageURL);

            return NoContent();
        }

        // DELETE: api/Posts/AdminDeletePost/1
        [Authorize(Roles = "Admin")]
        [HttpDelete("AdminDeletePost/{id:int}")]
        public async Task<IActionResult> AdminDeletePost(
            [FromRoute] int id)
        {
            var userIdClaim = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdClaim, out int adminId))
                return Unauthorized();

            var admin = await _context.Users
                .Include(u => u.Role)
                .FirstOrDefaultAsync(u => u.UserID == adminId);

            if (admin == null ||
                admin.AccountStatus != "Approved" ||
                admin.Role.RoleName != "Admin")
            {
                return Forbid();
            }

            var post = await _context.Posts
                .FirstOrDefaultAsync(p => p.PostID == id);

            if (post == null || post.IsDeleted)
                return NotFound("Post not found.");

            post.IsDeleted = true;
            post.DeletedAt = DateTime.UtcNow;
            post.DeletedBy = adminId;

            var auditLog = new AuditLog
            {
                UserID = adminId,
                Action = "PostRemovedByAdmin",
                Details = $"Admin {adminId} removed post {post.PostID}, created by user {post.UserID}."
            };

            _context.AuditLogs.Add(auditLog);

            await _context.SaveChangesAsync();

            if (post.ImageURL != null)
                await _blobStorage.DeleteImageAsync(post.ImageURL);

            return NoContent();
        }
    }
}
