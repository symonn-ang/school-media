namespace api.DTOs.Notifications
{
    public class NotificationResponseDto
    {
        public int NotificationID { get; set; }

        public int ActorID { get; set; }
        public string ActorFirstName { get; set; } = "";
        public string ActorLastName { get; set; } = "";
        public string? ActorProfilePicture { get; set; }

        public string NotificationType { get; set; } = "";

        public int? PostID { get; set; }
        public int? CommentID { get; set; }

        public bool IsRead { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
