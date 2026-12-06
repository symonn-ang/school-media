using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace api.Models
{
    public class SchoolEvent
    {
        [Key]
        public int EventID { get; set; }

        [Required]
        public int CreatedBy { get; set; }

        [Required]
        [MaxLength(150)]
        public string Title { get; set; } = "";

        [MaxLength(1000)]
        public string? Description { get; set; }

        [Required]
        [MaxLength(30)]
        public string EventType { get; set; } = "";

        public DateTime CreatedAt { get; set; }

        // Navigation property
        [ForeignKey(nameof(CreatedBy))]
        public User Creator { get; set; } = null!;
    }
}
