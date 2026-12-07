using System.ComponentModel.DataAnnotations;

namespace api.DTOs.Users
{
    public class ProfileUpdateDto
    {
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

        public int? PreferredProgramID { get; set; }
    }
}
