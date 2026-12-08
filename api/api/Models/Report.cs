using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace api.Models
{
    public class Report
    {
        [Key]
        public int ReportID { get; set; }

        [Required]
        public int ReporterID { get; set; }

        public int? PostID { get; set; }

        public int? CommentID { get; set; }

        [Required]
        [MaxLength(500)]
        public string Reason { get; set; } = "";

        [Required]
        [MaxLength(20)]
        public string Status { get; set; } = "Pending";

        public int? ReviewedBy { get; set; }

        public DateTime CreatedAt { get; set; }

        public DateTime? ReviewedAt { get; set; }

        [ForeignKey(nameof(ReporterID))]
        public User Reporter { get; set; } = null!;

        [ForeignKey(nameof(PostID))]
        public Post? Post { get; set; }

        [ForeignKey(nameof(CommentID))]
        public Comment? Comment { get; set; }

        [ForeignKey(nameof(ReviewedBy))]
        public User? Reviewer { get; set; }
    }
}
