using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace api.Models
{
    public class User
    {
        [Key]
        public int UserID { get; set; }

        [Required]
        public int RoleID { get; set; }

        public int? PreferredProgramID { get; set; }

        [Required]
        [MaxLength(255)]
        [EmailAddress]
        public string Email { get; set; } = "";

        [Required]
        [MaxLength(255)]
        public string PasswordHash { get; set; } = "";

        [Required]
        [MaxLength(100)]
        public string FirstName { get; set; } = "";

        [Required]
        [MaxLength(100)]
        public string LastName { get; set; } = "";

        [MaxLength(500)]
        public string? Bio { get; set; }

        [MaxLength(500)]
        public string? ProfilePicture { get; set; }

        [Required]
        [MaxLength(20)]
        public string AccountStatus { get; set; } = "Pending";

        public DateTime CreatedAt { get; set; }

        // Navigation properties
        [ForeignKey(nameof(RoleID))]
        public Role Role { get; set; } = null!;

        [ForeignKey(nameof(PreferredProgramID))]
        public AcademicProgram? PreferredProgram { get; set; }

        public ICollection<Post> Posts { get; set; } = new List<Post>();
        public ICollection<Comment> Comments { get; set; } = new List<Comment>();
    }
}
