using System.ComponentModel.DataAnnotations;

namespace api.DTOs.Auth
{
    public class RegisterUserDto
    {
        [Required]
        [MaxLength(255)]
        [EmailAddress]
        public string Email { get; set; } = "";

        [Required]
        [MinLength(8)]
        [MaxLength(128)]
        public string Password { get; set; } = "";

        [Required]
        [MaxLength(100)]
        public string FirstName { get; set; } = "";

        [Required]
        [MaxLength(100)]
        public string LastName { get; set; } = "";

        [Required]
        [MaxLength(30)]
        public string RoleName { get; set; } = "";
    }
}
