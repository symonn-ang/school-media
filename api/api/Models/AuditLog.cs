using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace api.Models
{
    public class AuditLog
    {
        [Key]
        public int LogID { get; set; }

        public int? UserID { get; set; }

        [Required]
        [MaxLength(100)]
        public string Action { get; set; } = "";

        [MaxLength(500)]
        public string? Details { get; set; }

        public DateTime CreatedAt { get; set; }

        // Navigation property
        [ForeignKey(nameof(UserID))]
        public User? User { get; set; }
    }
}
