namespace api.DTOs.Users
{
    public class PublicUserProfileDto
    {
        public int UserID { get; set; }
        public string Email { get; set; } = "";
        public string FirstName { get; set; } = "";
        public string LastName { get; set; } = "";
        public string? Bio { get; set; }
        public string? ProfilePicture { get; set; }
        public string RoleName { get; set; } = "";
        public string? PreferredProgramName { get; set; }
        public string AccountStatus { get; set; } = "";
        public int FollowersCount { get; set; }
        public int FollowingCount { get; set; }
        public bool IsFollowing { get; set; }
    }
}