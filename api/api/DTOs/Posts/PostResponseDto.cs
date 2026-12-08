namespace api.DTOs.Posts
{
    public class PostResponseDto
    {
        public int PostID { get; set; }
        public int UserID { get; set; }

        public string FirstName { get; set; } = "";
        public string LastName { get; set; } = "";
        public string Email { get; set; } = "";
        public string? ProfilePicture { get; set; }

        public string? Content { get; set; }
        public string? ImageURL { get; set; }

        public int LikeCount { get; set; }
        public int CommentCount { get; set; }
        public bool IsLiked { get; set; }

        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
    }
}
