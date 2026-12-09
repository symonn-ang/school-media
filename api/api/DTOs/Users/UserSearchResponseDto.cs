namespace api.DTOs.Users
{
    public class UserSearchResponseDto
    {
        public int UserID { get; set; }
        public string Email { get; set; } = "";
        public string FirstName { get; set; } = "";
        public string LastName { get; set; } = "";
        public string? ProfilePicture { get; set; }
        public string RoleName { get; set; } = "";
        public bool IsFollowing { get; set; }
    }
}
