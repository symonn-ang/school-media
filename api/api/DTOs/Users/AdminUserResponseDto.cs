namespace api.DTOs.Users
{
    public class AdminUserResponseDto
    {
        public int UserID { get; set; }
        public string Email { get; set; } = "";
        public string FirstName { get; set; } = "";
        public string LastName { get; set; } = "";
        public string? ProfilePicture { get; set; }
        public int? PreferredProgramID { get; set; }
        public string? PreferredProgramName { get; set; }
        public string RoleName { get; set; } = "";
        public string AccountStatus { get; set; } = "";
        public DateTime CreatedAt { get; set; }
    }
}
