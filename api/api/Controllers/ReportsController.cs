using api.Data;
using api.DTOs.Reports;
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
    public class ReportsController : ControllerBase
    {
        private readonly SocContext _context;

        public ReportsController(SocContext context)
        {
            _context = context;
        }

        // POST: api/Reports/ReportPost/1
        [HttpPost("ReportPost/{postId:int}")]
        public async Task<IActionResult> ReportPost(
            [FromRoute] int postId,
            [FromBody] CreateReportDto createDto)
        {
            if (string.IsNullOrWhiteSpace(createDto.Reason))
            {
                return BadRequest("Report reason is required.");
            }

            var userIdClaim = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdClaim, out int userId))
            {
                return Unauthorized();
            }

            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.UserID == userId &&
                                          u.AccountStatus == "Approved");

            if (user == null)
            {
                return Forbid();
            }

            var post = await _context.Posts
                .FirstOrDefaultAsync(p => p.PostID == postId && !p.IsDeleted);

            if (post == null)
            {
                return NotFound("Post not found.");
            }

            // Prevent users from reporting their own posts.
            if (post.UserID == userId)
            {
                return BadRequest("You cannot report your own post.");
            }

            // Prevent duplicate pending reports from the same user.
            var existingReport = await _context.Reports
                .AnyAsync(r => r.ReporterID == userId &&
                               r.PostID == postId &&
                               r.Status == "Pending");

            if (existingReport)
            {
                return Conflict("You already have a pending report for this post.");
            }

            var report = new Report
            {
                ReporterID = userId,
                PostID = postId,
                Reason = createDto.Reason.Trim(),
                Status = "Pending"
            };

            _context.Reports.Add(report);

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Post reported successfully.",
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

                    PostID = r.PostID,
                    PostContent = r.Post.Content,

                    Reason = r.Reason,
                    Status = r.Status,

                    ReviewedBy = r.ReviewedBy,
                    ReviewerFirstName = r.Reviewer != null
                        ? r.Reviewer.FirstName : null,
                    ReviewerLastName = r.Reviewer != null
                        ? r.Reviewer.LastName : null,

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

                    PostID = r.PostID,
                    PostContent = r.Post.Content,

                    Reason = r.Reason,
                    Status = r.Status,

                    ReviewedBy = r.ReviewedBy,
                    ReviewerFirstName = r.Reviewer != null
                        ? r.Reviewer.FirstName : null,
                    ReviewerLastName = r.Reviewer != null
                        ? r.Reviewer.LastName : null,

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
            [FromRoute] int id,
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
            {
                return Unauthorized();
            }

            var admin = await _context.Users
                .FirstOrDefaultAsync(u => u.UserID == adminId &&
                                          u.AccountStatus == "Approved");

            if (admin == null)
            {
                return Forbid();
            }

            var report = await _context.Reports
                .FirstOrDefaultAsync(r => r.ReportID == id);

            if (report == null)
            {
                return NotFound("Report not found.");
            }

            if (report.Status != "Pending")
            {
                return BadRequest("This report has already been reviewed.");
            }

            report.Status = reviewDto.Status;
            report.ReviewedBy = adminId;
            report.ReviewedAt = DateTime.UtcNow;

            var auditLog = new AuditLog
            {
                UserID = adminId,
                Action = "ReportReviewed",
                Details = $"Admin {adminId} {reviewDto.Status.ToLower()} report {report.ReportID} for post {report.PostID}."
            };

            _context.AuditLogs.Add(auditLog);

            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
