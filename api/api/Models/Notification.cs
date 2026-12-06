using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace api.Models
{
    public class Notification
    {
        [Key]
        public int NotificationID { get; set; }

        [Required]
        public int RecipientID { get; set; }

        [Required]
        public int ActorID { get; set; }

        [Required]
        [MaxLength(30)]
        public string NotificationType { get; set; } = "";

        public int? PostID { get; set; }

        public int? CommentID { get; set; }

        public bool IsRead { get; set; } = false;

        public DateTime CreatedAt { get; set; }

        [ForeignKey(nameof(RecipientID))]
        public User Recipient { get; set; } = null!;

        [ForeignKey(nameof(ActorID))]
        public User Actor { get; set; } = null!;

        [ForeignKey(nameof(PostID))]
        public Post? Post { get; set; }

        [ForeignKey(nameof(CommentID))]
        public Comment? Comment { get; set; }
    }
}
