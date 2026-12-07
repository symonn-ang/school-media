namespace api.DTOs.Users
{
    public class UserResponseDto
    {
        public int UserID { get; set; }

        public string Email { get; set; } = "";

        public string FirstName { get; set; } = "";

        public string LastName { get; set; } = "";

        public string? Bio { get; set; }

        public string? ProfilePicture { get; set; }

        public int? PreferredProgramID { get; set; }

        public string RoleName { get; set; } = "";

        public string AccountStatus { get; set; } = "";
    }
}
