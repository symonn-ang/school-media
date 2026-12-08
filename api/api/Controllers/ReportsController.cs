using api.Data;
using api.DTOs.Reports;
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
    public class ReportsController : ControllerBase
    {
        private readonly SocContext _context;

        public ReportsController(SocContext context)
        {
            _context = context;
        }

        private async Task<int?> GetApprovedUserId()
        {
            var userIdClaim = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdClaim, out int userId))
                return null;

            var userExists = await _context.Users.AnyAsync(u =>
                u.UserID == userId &&
                u.AccountStatus == "Approved");

            return userExists ? userId : null;
        }

        // POST: api/Reports/ReportPost/1
        [HttpPost("ReportPost/{postId:int}")]
        public async Task<IActionResult> ReportPost(
            int postId,
            [FromBody] CreateReportDto createDto)
        {
            if (string.IsNullOrWhiteSpace(createDto.Reason))
                return BadRequest("Report reason is required.");

            var userId = await GetApprovedUserId();

            if (userId == null)
                return Forbid();

            var post = await _context.Posts
                .FirstOrDefaultAsync(p =>
                    p.PostID == postId &&
                    !p.IsDeleted &&
                    p.User.AccountStatus == "Approved");

            if (post == null)
                return NotFound("Post not found.");

            if (post.UserID == userId.Value)
                return BadRequest("You cannot report your own post.");

            var existingReport = await _context.Reports.AnyAsync(r =>
                r.ReporterID == userId.Value &&
                r.PostID == postId &&
                r.Status == "Pending");

            if (existingReport)
                return Conflict("You already have a pending report for this post.");

            var report = new Report
            {
                ReporterID = userId.Value,
                PostID = postId,
                CommentID = null,
                Reason = createDto.Reason.Trim(),
                Status = "Pending",
                CreatedAt = DateTime.UtcNow
            };

            _context.Reports.Add(report);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Post reported successfully.",
                reportID = report.ReportID
            });
        }

        // POST: api/Reports/ReportComment/1
        [HttpPost("ReportComment/{commentId:int}")]
        public async Task<IActionResult> ReportComment(
            int commentId,
            [FromBody] CreateReportDto createDto)
        {
            if (string.IsNullOrWhiteSpace(createDto.Reason))
                return BadRequest("Report reason is required.");

            var userId = await GetApprovedUserId();

            if (userId == null)
                return Forbid();

            var comment = await _context.Comments
                .Include(c => c.Post)
                .FirstOrDefaultAsync(c =>
                    c.CommentID == commentId &&
                    !c.IsDeleted &&
                    !c.Post.IsDeleted &&
                    c.User.AccountStatus == "Approved" &&
                    c.Post.User.AccountStatus == "Approved");

            if (comment == null)
                return NotFound("Comment not found.");

            if (comment.UserID == userId.Value)
                return BadRequest("You cannot report your own comment.");

            var existingReport = await _context.Reports.AnyAsync(r =>
                r.ReporterID == userId.Value &&
                r.CommentID == commentId &&
                r.Status == "Pending");

            if (existingReport)
                return Conflict("You already have a pending report for this comment.");

            var report = new Report
            {
                ReporterID = userId.Value,
                PostID = null,
                CommentID = commentId,
                Reason = createDto.Reason.Trim(),
                Status = "Pending",
                CreatedAt = DateTime.UtcNow
            };

            _context.Reports.Add(report);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Comment reported successfully.",
                reportID = report.ReportID
            });
        }

        // GET: api/Reports/GetAllReports
        [Authorize(Roles = "Admin")]
        [HttpGet("GetAllReports")]
        public async Task<ActionResult<List<ReportResponseDto>>> GetAllReports()
        {
            var reports = await _context.Reports
                .OrderByDescending(r => r.CreatedAt)
                .Select(r => new ReportResponseDto
                {
                    ReportID = r.ReportID,

                    ReporterID = r.ReporterID,
                    ReporterFirstName = r.Reporter.FirstName,
                    ReporterLastName = r.Reporter.LastName,

                    TargetType = r.PostID != null ? "Post" : "Comment",

                    PostID = r.PostID,
                    PostContent = r.Post != null
                        ? r.Post.Content
                        : null,

                    CommentID = r.CommentID,
                    CommentContent = r.Comment != null
                        ? r.Comment.Content
                        : null,

                    RelatedPostID = r.Comment != null
                        ? r.Comment.PostID
                        : null,

                    Reason = r.Reason,
                    Status = r.Status,

                    ReviewedBy = r.ReviewedBy,
                    ReviewerFirstName = r.Reviewer != null
                        ? r.Reviewer.FirstName
                        : null,
                    ReviewerLastName = r.Reviewer != null
                        ? r.Reviewer.LastName
                        : null,

                    CreatedAt = r.CreatedAt,
                    ReviewedAt = r.ReviewedAt
                })
                .ToListAsync();

            return Ok(reports);
        }

        // GET: api/Reports/GetPendingReports
        [Authorize(Roles = "Admin")]
        [HttpGet("GetPendingReports")]
        public async Task<ActionResult<List<ReportResponseDto>>> GetPendingReports()
        {
            var reports = await _context.Reports
                .Where(r => r.Status == "Pending")
                .OrderByDescending(r => r.CreatedAt)
                .Select(r => new ReportResponseDto
                {
                    ReportID = r.ReportID,

                    ReporterID = r.ReporterID,
                    ReporterFirstName = r.Reporter.FirstName,
                    ReporterLastName = r.Reporter.LastName,

                    TargetType = r.PostID != null ? "Post" : "Comment",

                    PostID = r.PostID,
                    PostContent = r.Post != null
                        ? r.Post.Content
                        : null,

                    CommentID = r.CommentID,
                    CommentContent = r.Comment != null
                        ? r.Comment.Content
                        : null,

                    RelatedPostID = r.Comment != null
                        ? r.Comment.PostID
                        : null,

                    Reason = r.Reason,
                    Status = r.Status,

                    ReviewedBy = r.ReviewedBy,
                    ReviewerFirstName = r.Reviewer != null
                        ? r.Reviewer.FirstName
                        : null,
                    ReviewerLastName = r.Reviewer != null
                        ? r.Reviewer.LastName
                        : null,

                    CreatedAt = r.CreatedAt,
                    ReviewedAt = r.ReviewedAt
                })
                .ToListAsync();

            return Ok(reports);
        }

        // PUT: api/Reports/ReviewReport/1
        [Authorize(Roles = "Admin")]
        [HttpPut("ReviewReport/{id:int}")]
        public async Task<IActionResult> ReviewReport(
            int id,
            [FromBody] ReviewReportDto reviewDto)
        {
            if (reviewDto.Status != "Resolved" &&
                reviewDto.Status != "Rejected")
            {
                return BadRequest(
                    "Invalid status. Allowed values are Resolved and Rejected.");
            }

            var userIdClaim = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdClaim, out int adminId))
                return Unauthorized();

            var admin = await _context.Users
                .AnyAsync(u =>
                    u.UserID == adminId &&
                    u.AccountStatus == "Approved" &&
                    u.Role.RoleName == "Admin");

            if (!admin)
                return Forbid();

            var report = await _context.Reports
                .FirstOrDefaultAsync(r => r.ReportID == id);

            if (report == null)
                return NotFound("Report not found.");

            if (report.Status != "Pending")
                return BadRequest("This report has already been reviewed.");

            report.Status = reviewDto.Status;
            report.ReviewedBy = adminId;
            report.ReviewedAt = DateTime.UtcNow;

            var targetType = report.PostID != null
                ? "post"
                : "comment";

            var targetId = report.PostID ?? report.CommentID;

            var auditLog = new AuditLog
            {
                UserID = adminId,
                Action = "ReportReviewed",
                Details =
                    $"Admin {adminId} {reviewDto.Status.ToLower()} " +
                    $"report {report.ReportID} for {targetType} {targetId}."
            };

            _context.AuditLogs.Add(auditLog);

            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
